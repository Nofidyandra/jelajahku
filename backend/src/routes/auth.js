import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

const registerSchema = z.object({
  full_name: z.string().min(2, 'Nama lengkap minimal 2 karakter.'),
  email: z.string().email('Format email tidak valid.'),
  password: z.string().min(6, 'Password minimal 6 karakter.'),
});

const loginSchema = z.object({
  email: z.string().email('Format email tidak valid.'),
  password: z.string().min(1, 'Password wajib diisi.'),
});

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        data: null,
        message: parsed.error.issues[0].message,
      });
    }

    const { full_name, email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        data: null,
        message: 'Email sudah terdaftar.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, 'user')
       RETURNING id, full_name, email, role, created_at`,
      [full_name.trim(), normalizedEmail, passwordHash]
    );

    const user = result.rows[0];
    const token = generateToken(user);

    res.status(201).json({
      success: true,
      data: { user, token },
      message: 'Registrasi berhasil.',
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        data: null,
        message: parsed.error.issues[0].message,
      });
    }

    const { email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    const result = await pool.query(
      'SELECT id, full_name, email, password_hash, role, created_at FROM users WHERE email = $1',
      [normalizedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        data: null,
        message: 'Email atau password salah.',
      });
    }

    const userRow = result.rows[0];
    const isMatch = await bcrypt.compare(password, userRow.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        data: null,
        message: 'Email atau password salah.',
      });
    }

    const user = {
      id: userRow.id,
      full_name: userRow.full_name,
      email: userRow.email,
      role: userRow.role,
      created_at: userRow.created_at,
    };
    const token = generateToken(user);

    res.json({
      success: true,
      data: { user, token },
      message: 'Login berhasil.',
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, full_name, email, role, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Pengguna tidak ditemukan.',
      });
    }

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Data pengguna berhasil dimuat.',
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/auth/profile (Update nama lengkap & opsional ganti password)
router.put('/profile', authenticate, async (req, res, next) => {
  try {
    const { full_name, password } = req.body;

    if (!full_name || full_name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'Nama lengkap minimal 2 karakter.',
      });
    }

    if (password && password.length < 6) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'Password baru minimal 6 karakter.',
      });
    }

    let result;
    if (password) {
      const passwordHash = await bcrypt.hash(password, 10);
      result = await pool.query(
        `UPDATE users
         SET full_name = $1, password_hash = $2
         WHERE id = $3
         RETURNING id, full_name, email, role, created_at`,
        [full_name.trim(), passwordHash, req.user.id]
      );
    } else {
      result = await pool.query(
        `UPDATE users
         SET full_name = $1
         WHERE id = $2
         RETURNING id, full_name, email, role, created_at`,
        [full_name.trim(), req.user.id]
      );
    }

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Profil berhasil diperbarui.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
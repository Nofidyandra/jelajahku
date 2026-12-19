import { Router } from 'express';
import { pool } from '../config/db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// GET /api/favorites (Daftar wisata favorit user yang sedang login)
router.get('/', authenticate, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT d.*, c.name AS category_name, f.created_at AS favorited_at
        FROM favorites f
        JOIN destinations d ON f.destination_id = d.id
        LEFT JOIN categories c ON d.category_id = c.id
        WHERE f.user_id = $1
        ORDER BY f.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, data: result.rows, message: 'Daftar favorit berhasil dimuat.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/favorites/check/:destinationId (Cek apakah sudah difavoritkan)
router.get('/check/:destinationId', authenticate, async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id FROM favorites WHERE user_id = $1 AND destination_id = $2',
      [req.user.id, req.params.destinationId]
    );
    res.json({ success: true, data: { isFavorited: result.rows.length > 0 } });
  } catch (err) {
    next(err);
  }
});

// POST /api/favorites/toggle (Tambah atau hapus favorit)
router.post('/toggle', authenticate, async (req, res, next) => {
  try {
    const { destination_id } = req.body;
    if (!destination_id) {
      return res.status(400).json({ success: false, message: 'destination_id wajib diisi.' });
    }

    const existing = await pool.query(
      'SELECT id FROM favorites WHERE user_id = $1 AND destination_id = $2',
      [req.user.id, destination_id]
    );

    if (existing.rows.length > 0) {
      await pool.query('DELETE FROM favorites WHERE id = $1', [existing.rows[0].id]);
      return res.json({
        success: true,
        data: { isFavorited: false },
        message: 'Dihapus dari daftar favorit.',
      });
    }

    await pool.query(
      'INSERT INTO favorites (user_id, destination_id) VALUES ($1, $2)',
      [req.user.id, destination_id]
    );
    res.status(201).json({
      success: true,
      data: { isFavorited: true },
      message: 'Ditambahkan ke daftar favorit.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
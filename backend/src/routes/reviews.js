import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

const reviewSchema = z.object({
  destination_id: z.string().uuid('ID destinasi tidak valid'),
  rating: z.number().int().min(1, 'Rating minimal 1').max(5, 'Rating maksimal 5'),
  comment: z.string().min(5, 'Ulasan minimal 5 karakter').max(500, 'Ulasan maksimal 500 karakter'),
});

// GET /api/reviews/:destinationId (Daftar ulasan per destinasi)
router.get('/:destinationId', async (req, res, next) => {
  try {
    const result = await pool.query(
        `SELECT r.id, r.rating, r.comment, r.created_at, u.id AS user_id, u.full_name
        FROM reviews r
        JOIN users u ON r.user_id = u.id
        WHERE r.destination_id = $1
        ORDER BY r.created_at DESC`,
      [req.params.destinationId]
    );
    res.json({ success: true, data: result.rows, message: 'Ulasan berhasil dimuat.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/reviews (Tambah/Update ulasan & hitung ulang rata-rata rating)
router.post('/', authenticate, async (req, res, next) => {
  try {
    const parsed = reviewSchema.safeParse({
      ...req.body,
      rating: Number(req.body.rating),
    });
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0].message,
      });
    }

    const { destination_id, rating, comment } = parsed.data;

    await pool.query(
      `INSERT INTO reviews (user_id, destination_id, rating, comment)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, destination_id)
       DO UPDATE SET rating = EXCLUDED.rating, comment = EXCLUDED.comment, created_at = NOW()`,
      [req.user.id, destination_id, rating, comment]
    );

    // Hitung ulang rating_avg dan review_count di tabel destinations
    await pool.query(
      `UPDATE destinations
        SET rating_avg = COALESCE((SELECT ROUND(AVG(rating)::numeric, 1) FROM reviews WHERE destination_id = $1), 0),
            review_count = (SELECT COUNT(*) FROM reviews WHERE destination_id = $1)
        WHERE id = $1`,
      [destination_id]
    );

    res.status(201).json({ success: true, message: 'Ulasan Anda berhasil disimpan.' });
  } catch (err) {
    next(err);
  }
});

export default router;
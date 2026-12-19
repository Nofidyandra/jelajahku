import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { authenticate, authorizeAdmin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

// GET /api/destinations/categories
router.get('/categories', async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY name ASC');
    res.json({ success: true, data: result.rows, message: 'Daftar kategori berhasil dimuat.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/destinations/nearby?lat=-5.4292&lng=105.2610&radius=100
router.get('/nearby', async (req, res, next) => {
  try {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const radius = Number(req.query.radius) || 100;

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'Parameter lat dan lng wajib berupa angka.',
      });
    }

    const result = await pool.query(
      'SELECT * FROM get_nearby_destinations($1, $2, $3)',
      [lat, lng, radius]
    );
    res.json({ success: true, data: result.rows, message: 'Destinasi terdekat berhasil dimuat.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/destinations (Filter, Search, Sort, Pagination)
router.get('/', async (req, res, next) => {
  try {
    const {
      search = '',
      category = '',
      province = '',
      maxPrice,
      minRating,
      featured,
      sort = 'popular',
      page = 1,
      limit = 9,
    } = req.query;

    const conditions = [];
    const values = [];
    let idx = 1;

    if (search) {
      conditions.push(`(d.name ILIKE $${idx} OR d.city ILIKE $${idx} OR d.province ILIKE $${idx})`);
      values.push(`%${search}%`);
      idx++;
    }
    if (category) {
      conditions.push(`c.slug = $${idx}`);
      values.push(category);
      idx++;
    }
    if (province) {
      conditions.push(`d.province ILIKE $${idx}`);
      values.push(`%${province}%`);
      idx++;
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      conditions.push(`d.ticket_price <= $${idx}`);
      values.push(Number(maxPrice));
      idx++;
    }
    if (minRating !== undefined && minRating !== '') {
      conditions.push(`d.rating_avg >= $${idx}`);
      values.push(Number(minRating));
      idx++;
    }
    if (featured === 'true') {
      conditions.push(`d.is_featured = TRUE`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const sortMap = {
      popular: 'd.review_count DESC, d.rating_avg DESC',
      rating: 'd.rating_avg DESC, d.review_count DESC',
      cheapest: 'd.ticket_price ASC',
      newest: 'd.created_at DESC',
    };
    const orderBy = sortMap[sort] || sortMap.popular;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 9));
    const offset = (pageNum - 1) * limitNum;

    const countQuery = `
      SELECT COUNT(*) FROM destinations d
      LEFT JOIN categories c ON d.category_id = c.id
      ${whereClause}
    `;
    const countRes = await pool.query(countQuery, values);
    const total = Number(countRes.rows[0].count);

    const dataQuery = `
      SELECT d.*, c.name AS category_name, c.slug AS category_slug
      FROM destinations d
      LEFT JOIN categories c ON d.category_id = c.id
      ${whereClause}
      ORDER BY ${orderBy}
      LIMIT $${idx} OFFSET $${idx + 1}
    `;
    const dataRes = await pool.query(dataQuery, [...values, limitNum, offset]);

    res.json({
      success: true,
      data: dataRes.rows,
      message: 'Daftar destinasi berhasil dimuat.',
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/destinations/:slug (Detail + Wisata Serupa)
router.get('/:slug', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT d.*, c.name AS category_name, c.slug AS category_slug
        FROM destinations d
        LEFT JOIN categories c ON d.category_id = c.id
        WHERE d.slug = $1`,
      [req.params.slug]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Destinasi tidak ditemukan.',
      });
    }

    const destination = result.rows[0];

    const similarRes = await pool.query(
        `SELECT d.*, c.name AS category_name
        FROM destinations d
        LEFT JOIN categories c ON d.category_id = c.id
        WHERE d.category_id = $1 AND d.id != $2
        ORDER BY d.rating_avg DESC
        LIMIT 3`,
      [destination.category_id, destination.id]
    );

    res.json({
      success: true,
      data: { ...destination, similar: similarRes.rows },
      message: 'Detail destinasi berhasil dimuat.',
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/destinations/upload (Upload gambar lokal khusus Admin)
router.post('/upload', authenticate, authorizeAdmin, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      data: null,
      message: 'File gambar wajib diunggah.',
    });
  }
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const imageUrl = `${baseUrl}/uploads/${req.file.filename}`;
  res.status(201).json({
    success: true,
    data: { url: imageUrl },
    message: 'Gambar berhasil diunggah.',
  });
});

const destinationSchema = z.object({
  name: z.string().min(3),
  slug: z.string().min(3),
  description: z.string().min(10),
  province: z.string().min(2),
  city: z.string().min(2),
  address: z.string().optional().default(''),
  latitude: z.number(),
  longitude: z.number(),
  ticket_price: z.number().int().min(0),
  opening_hours: z.string().optional().default('08:00 - 17:00 WIB'),
  facilities: z.array(z.string()).optional().default([]),
  images: z.array(z.string()).optional().default([]),
  category_id: z.string().uuid().nullable().optional(),
  is_featured: z.boolean().optional().default(false),
});

// POST /api/destinations (Khusus Admin)
router.post('/', authenticate, authorizeAdmin, async (req, res, next) => {
  try {
    const parsed = destinationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        data: null,
        message: parsed.error.issues[0].message,
      });
    }

    const d = parsed.data;
    const result = await pool.query(
      `INSERT INTO destinations
        (name, slug, description, province, city, address, latitude, longitude, ticket_price, opening_hours, facilities, images, category_id, is_featured)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       RETURNING *`,
      [
        d.name, d.slug, d.description, d.province, d.city, d.address,
        d.latitude, d.longitude, d.ticket_price, d.opening_hours,
        d.facilities, d.images, d.category_id || null, d.is_featured,
      ]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0],
      message: 'Destinasi berhasil ditambahkan.',
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/destinations/:id (Update destinasi khusus Admin)
router.put('/:id', authenticate, authorizeAdmin, async (req, res, next) => {
  try {
    const parsed = destinationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        data: null,
        message: parsed.error.issues[0].message,
      });
    }

    const d = parsed.data;
    const result = await pool.query(
      `UPDATE destinations
        SET name = $1,
            slug = $2,
            description = $3,
            province = $4,
            city = $5,
            address = $6,
            latitude = $7,
            longitude = $8,
            ticket_price = $9,
            opening_hours = $10,
            facilities = $11,
            images = $12,
            category_id = $13,
            is_featured = $14
        WHERE id = $15
       RETURNING *`,
      [
        d.name,
        d.slug,
        d.description,
        d.province,
        d.city,
        d.address,
        d.latitude,
        d.longitude,
        d.ticket_price,
        d.opening_hours,
        d.facilities,
        d.images,
        d.category_id || null,
        d.is_featured,
        req.params.id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Destinasi tidak ditemukan.',
      });
    }

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Destinasi berhasil diperbarui.',
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/destinations/:id (Khusus Admin)
router.delete('/:id', authenticate, authorizeAdmin, async (req, res, next) => {
  try {
    const result = await pool.query('DELETE FROM destinations WHERE id = $1 RETURNING id', [
      req.params.id,
    ]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Destinasi tidak ditemukan.' });
    }
    res.json({ success: true, data: null, message: 'Destinasi berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
});

export default router;
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import { pool } from './config/db.js';
import authRoutes from './routes/auth.js';
import destinationRoutes from './routes/destinations.js';
import favoriteRoutes from './routes/favorites.js';
import reviewRoutes from './routes/reviews.js';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/uploads', express.static(path.resolve('uploads')));

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ success: true, data: null, message: 'Server & PostgreSQL lokal terhubung!' });
  } catch (err) {
    res.status(500).json({ success: false, data: null, message: `Gagal koneksi DB: ${err.message}` });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/reviews', reviewRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    success: false,
    data: null,
    message: err.message || 'Terjadi kesalahan pada server.',
  });
});

app.listen(PORT, () => {
  console.log(`Server JelajahKu berjalan di http://localhost:${PORT}`);
});
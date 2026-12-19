import bcrypt from 'bcryptjs';
import { pool } from './src/config/db.js';

async function seedUsers() {
  try {
    const adminHash = await bcrypt.hash('admin123', 10);
    const userHash = await bcrypt.hash('user123', 10);

    await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES
         ('Admin JelajahKu', 'admin@jelajahku.id', $1, 'admin'),
         ('Budi Wisatawan', 'budi@jelajahku.id', $2, 'user')
       ON CONFLICT (email) DO UPDATE
       SET password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role`,
      [adminHash, userHash]
    );

    console.log('Berhasil membuat/memperbarui akun demo!');
  } catch (err) {
    console.error('Gagal:', err.message);
  } finally {
    await pool.end();
  }
}

seedUsers();
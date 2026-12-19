# JelajahKu — Platform Rekomendasi Wisata Domestik Indonesia

**JelajahKu** adalah aplikasi web full-stack untuk menemukan, memfilter, menyimpan, dan mengulas destinasi wisata domestik di Indonesia. Aplikasi ini dilengkapi dengan peta interaktif (Leaflet + OpenStreetMap), deteksi wisata terdekat berbasis GPS, sistem ulasan & rating otomatis, serta Panel Admin untuk pengelolaan data destinasi secara penuh (Full CRUD + Upload Gambar + Map Picker).

---

## Fitur Utama

### Publik (Tamu)
- **Beranda Interaktif:** Pencarian cepat, filter kategori, destinasi unggulan, dan rekomendasi wisata terdekat menggunakan Geolocation browser.
- **Jelajahi Wisata:** Pencarian dengan debounce, filter berdasarkan kategori, provinsi, batas harga tiket, pengurutan (terpopuler, rating tertinggi, termurah, terbaru), serta pagination.
- **Detail Destinasi:** Informasi lengkap (harga tiket, jam buka, alamat, fasilitas), galeri foto, peta lokasi interaktif Leaflet, ulasan wisatawan, dan rekomendasi wisata serupa.

### Wisatawan (Pengguna Terdaftar)
- **Autentikasi JWT:** Registrasi, login, dan proteksi rute berbasis token.
- **Wisata Favorit:** Menyimpan dan menghapus destinasi ke daftar favorit pribadi (`/favorit`).
- **Ulasan & Rating:** Memberikan rating bintang (1–5) dan komentar yang otomatis memperbarui rata-rata rating destinasi.
- **Profil Saya:** Memperbarui nama lengkap dan mengganti password akun (`/profil`).

### Administrator
- **Panel Admin (`/admin`):** Ringkasan statistik (total destinasi, total ulasan, rata-rata rating).
- **Full CRUD Destinasi:** Tambah, edit, dan hapus data destinasi wisata.
- **Map Picker:** Memilih koordinat `latitude` dan `longitude` cukup dengan mengklik titik lokasi di peta Leaflet.
- **Upload Gambar Lokal:** Mengunggah foto destinasi langsung ke penyimpanan lokal server (`backend/uploads/`).

---

## Teknologi yang Digunakan

| Lapisan | Teknologi |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, Leaflet (`react-leaflet`) |
| **Backend** | Node.js, Express.js, PostgreSQL (`pg`), JSON Web Token (`jsonwebtoken`), `bcryptjs`, `zod`, `multer` |
| **Database** | PostgreSQL (lokal) |

---

## Struktur Proyek

```text
jelajahku/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js              # Koneksi PostgreSQL Pool
│   │   ├── middleware/
│   │   │   ├── auth.js            # Middleware JWT & Role Admin
│   │   │   └── upload.js          # Konfigurasi Multer untuk upload gambar
│   │   ├── routes/
│   │   │   ├── auth.js            # Endpoint autentikasi & profil
│   │   │   ├── destinations.js    # Endpoint destinasi, kategori, nearby, upload
│   │   │   ├── favorites.js       # Endpoint simpan/hapus favorit
│   │   │   └── reviews.js         # Endpoint ulasan & rating
│   │   └── server.js              # Entry point Express server
│   ├── uploads/                   # Penyimpanan file gambar lokal
│   ├── seed-users.js              # Script pembuatan akun demo
│   ├── .env                       # Variabel lingkungan backend
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/            # Navbar, Footer, ProtectedRoute
    │   │   ├── ui/                # Button, Input, Select, Card, Modal, Toast, dll.
    │   │   ├── DestinationCard.jsx
    │   │   ├── MapPicker.jsx
    │   │   └── ReviewSection.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx    # State autentikasi global
    │   ├── hooks/                 # useDebounce, useGeolocation
    │   ├── lib/
    │   │   └── api.js             # Instance Axios + Interceptor Token
    │   ├── pages/                 # Home, List, Detail, Login, Register, Favorites, Profile, Admin, 404
    │   ├── utils/
    │   │   └── format.js          # Helper format mata uang Rupiah
    │   ├── App.jsx
    │   └── index.css
    ├── .env                       # Variabel lingkungan frontend
    ├── tailwind.config.js
    └── package.json
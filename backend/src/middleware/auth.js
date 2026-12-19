import jwt from 'jsonwebtoken';

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      data: null,
      message: 'Akses ditolak. Silakan login terlebih dahulu.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // berisi { id, email, role }
    next();
  } catch {
    return res.status(401).json({
      success: false,
      data: null,
      message: 'Sesi login tidak valid atau sudah kedaluwarsa.',
    });
  }
}

export function authorizeAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({
      success: false,
      data: null,
      message: 'Akses ditolak. Halaman ini khusus Admin.',
    });
  }
  next();
}
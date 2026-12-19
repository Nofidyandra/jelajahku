import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, ArrowLeft } from 'lucide-react';
import Button from '../components/ui/Button';

export default function NotFoundPage() {
  useEffect(() => {
    document.title = 'Halaman Tidak Ditemukan — JelajahKu';
  }, []);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-700">
        <Compass className="h-9 w-9 text-accent-600" />
      </div>

      <p className="text-sm font-bold uppercase tracking-widest text-primary-700">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
        Maaf, rute atau destinasi wisata yang Anda cari tidak tersedia atau sudah dipindahkan.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to="/">
          <Button variant="primary">
            <Home className="h-4 w-4" /> Kembali ke Beranda
          </Button>
        </Link>
        <Link to="/wisata">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4" /> Jelajahi Wisata
          </Button>
        </Link>
      </div>
    </div>
  );
}
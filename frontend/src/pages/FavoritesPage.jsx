import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { api } from '../lib/api';
import DestinationCard from '../components/DestinationCard';
import EmptyState from '../components/ui/EmptyState';
import { DestinationCardSkeleton } from '../components/ui/Skeleton';

export default function FavoritesPage() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Wisata Favorit Saya — JelajahKu';
    api
      .get('/favorites')
      .then((res) => setFavorites(res.data.data || []))
      .catch((err) => console.error('Gagal memuat favorit:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-center gap-2">
        <Heart className="h-6 w-6 fill-red-500 text-red-500" />
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Wisata Favorit Saya</h1>
          <p className="text-sm text-slate-500">
            Daftar destinasi yang sudah Anda simpan untuk rencana liburan.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <DestinationCardSkeleton key={i} />
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <EmptyState
          title="Belum ada wisata favorit"
          description="Klik tombol Simpan Favorit pada halaman detail wisata untuk menyimpannya di sini."
          actionLabel="Jelajahi Wisata"
          onAction={() => navigate('/wisata')}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      )}
    </div>
  );
}
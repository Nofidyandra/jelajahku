import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Compass, ArrowRight, Navigation, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import DestinationCard from '../components/DestinationCard';
import { DestinationCardSkeleton } from '../components/ui/Skeleton';

export default function HomePage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [nearby, setNearby] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nearbyLoading, setNearbyLoading] = useState(false);

  useEffect(() => {
    document.title = 'JelajahKu — Eksplorasi Pariwisata Indonesia';

    Promise.all([
      api.get('/destinations?featured=true&limit=6'),
      api.get('/destinations/categories'),
    ])
      .then(([featRes, catRes]) => {
        setFeatured(featRes.data.data || []);
        setCategories(catRes.data.data || []);
      })
      .catch((err) => console.error('Gagal memuat beranda:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const query = search.trim();
    navigate(query ? `/wisata?search=${encodeURIComponent(query)}` : '/wisata');
  };

  const handleFindNearby = () => {
    if (!navigator.geolocation) return;
    setNearbyLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await api.get(
            `/destinations/nearby?lat=${latitude}&lng=${longitude}&radius=150`
          );
          setNearby(res.data.data || []);
        } catch (err) {
          console.error('Gagal memuat wisata terdekat:', err);
        } finally {
          setNearbyLoading(false);
        }
      },
      () => setNearbyLoading(false)
    );
  };

  return (
    <div className="pb-16">
      {/* Hero Editorial Luxury */}
      <section className="relative overflow-hidden bg-primary-950 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary-950/75 via-primary-950/65 to-primary-950/95" />

        <div className="relative mx-auto max-w-5xl px-4 py-20 text-center sm:py-28">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-accent-400/40 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-accent-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-accent-400" />
            Pesona Pariwisata Nusantara
          </div>

          <h1 className="mx-auto mt-6 max-w-3xl font-serif text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
            Temukan Keindahan Tersembunyi di Setiap Sudut{' '}
            <span className="italic text-accent-300">Indonesia</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
            Jelajahi destinasi alam, budaya, hingga kuliner terbaik dengan peta interaktif,
            informasi tiket transparan, dan ulasan terpercaya dari sesama pelancong.
          </p>

          {/* Floating Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-9 flex max-w-2xl flex-col gap-2 rounded-2xl border border-white/15 bg-white/95 p-2 shadow-elevated backdrop-blur-md sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari pantai, gunung, kota, atau provinsi..."
                className="w-full rounded-xl border-0 bg-transparent py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-primary-800"
            >
              Jelajahi <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Kategori Cepat */}
          {categories.length > 0 && (
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/wisata?category=${cat.slug}`}
                  className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm hover:border-accent-300 hover:bg-accent-500/20 hover:text-white"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Destinasi Unggulan */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-accent-600">
              Kurasi Pilihan
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
              Destinasi Unggulan Nusantara
            </h2>
          </div>

          <Link
            to="/wisata"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:text-primary-900"
          >
            Lihat Semua Destinasi <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <DestinationCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        )}
      </section>

      {/* Bagian Wisata Terdekat */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="rounded-3xl border border-primary-100 bg-gradient-to-r from-primary-900 via-primary-800 to-primary-900 p-8 text-white shadow-elevated sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-300">
                <Compass className="h-4 w-4" /> Deteksi Lokasi Otomatis
              </div>
              <h2 className="mt-2 font-serif text-2xl font-bold text-white sm:text-3xl">
                Ingin Liburan Dekat dari Lokasi Anda?
              </h2>
              <p className="mt-2 text-sm text-primary-100">
                Aktifkan lokasi browser untuk menemukan rekomendasi wisata terdekat dalam radius
                150 km dari posisi Anda saat ini.
              </p>
            </div>

            <button
              type="button"
              onClick={handleFindNearby}
              disabled={nearbyLoading}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-accent-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-sm hover:bg-accent-400 disabled:opacity-60"
            >
              <Navigation className="h-4 w-4" />
              {nearbyLoading ? 'Mencari Lokasi...' : 'Cari Wisata Terdekat'}
            </button>
          </div>
        </div>

        {nearby.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {nearby.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
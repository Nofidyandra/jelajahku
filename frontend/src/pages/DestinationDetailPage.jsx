import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Clock, Ticket, ArrowLeft, CheckCircle2, Heart } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { formatRupiah } from '../utils/format';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import RatingStars from '../components/ui/RatingStars';
import DestinationCard from '../components/DestinationCard';
import ReviewSection from '../components/ReviewSection';
import EmptyState from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';

// Perbaikan ikon marker default Leaflet di Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

export default function DestinationDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [destination, setDestination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  const fetchDetail = useCallback(async () => {
    try {
      const res = await api.get(`/destinations/${slug}`);
      setDestination(res.data.data);
      document.title = `${res.data.data.name} — JelajahKu`;
    } catch {
      setError('Destinasi tidak ditemukan.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchDetail();
  }, [fetchDetail]);

  // Cek status favorit jika user sudah login
  useEffect(() => {
    if (!user || !destination?.id) {
      setIsFavorited(false);
      return;
    }
    api
      .get(`/favorites/check/${destination.id}`)
      .then((res) => setIsFavorited(res.data.data?.isFavorited || false))
      .catch(() => setIsFavorited(false));
  }, [user, destination?.id]);

  const handleToggleFavorite = async () => {
    if (!user) {
      addToast('Silakan masuk terlebih dahulu untuk menyimpan favorit.', 'info');
      navigate('/login');
      return;
    }

    setFavLoading(true);
    try {
      const res = await api.post('/favorites/toggle', {
        destination_id: destination.id,
      });
      const nextState = res.data.data.isFavorited;
      setIsFavorited(nextState);
      addToast(res.data.message, 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Gagal memperbarui favorit.', 'error');
    } finally {
      setFavLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <EmptyState type="error" title={error || 'Destinasi tidak ditemukan'} />
      </div>
    );
  }

  const mainImage =
    destination.images?.[0] ||
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200';

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link
        to="/wisata"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary-700"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Wisata
      </Link>

      {/* Header & Gambar Utama */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="aspect-[16/9] w-full bg-slate-200">
          <img
            src={mainImage}
            alt={destination.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {destination.category_name && <Badge>{destination.category_name}</Badge>}
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-primary-600" />
                  {destination.city}, {destination.province}
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {destination.name}
              </h1>

              <div className="mt-2 flex items-center gap-2">
                <RatingStars rating={Number(destination.rating_avg || 0)} />
                <span className="text-sm font-semibold text-slate-800">
                  {Number(destination.rating_avg || 0).toFixed(1)}
                </span>
                <span className="text-sm text-slate-500">
                  ({destination.review_count || 0} ulasan)
                </span>
              </div>
            </div>

            {/* Tombol Simpan Favorit */}
            <Button
              variant={isFavorited ? 'danger' : 'outline'}
              size="md"
              onClick={handleToggleFavorite}
              isLoading={favLoading}
              className="shrink-0"
            >
              <Heart className={`h-4 w-4 ${isFavorited ? 'fill-white text-white' : ''}`} />
              {isFavorited ? 'Tersimpan di Favorit' : 'Simpan Favorit'}
            </Button>
          </div>

          {/* Info Cepat */}
          <div className="mt-6 grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <Ticket className="h-5 w-5 text-primary-700" />
              <div>
                <p className="text-xs text-slate-500">Harga Tiket</p>
                <p className="text-sm font-bold text-slate-900">
                  {formatRupiah(destination.ticket_price)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-primary-700" />
              <div>
                <p className="text-xs text-slate-500">Jam Buka</p>
                <p className="text-sm font-bold text-slate-900">{destination.opening_hours}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-primary-700" />
              <div>
                <p className="text-xs text-slate-500">Alamat</p>
                <p className="line-clamp-1 text-sm font-bold text-slate-900">
                  {destination.address || `${destination.city}, ${destination.province}`}
                </p>
              </div>
            </div>
          </div>

          {/* Deskripsi */}
          <div className="mt-6">
            <h2 className="text-lg font-bold text-slate-900">Tentang Destinasi</h2>
            <p className="mt-2 leading-relaxed text-slate-700">{destination.description}</p>
          </div>

          {/* Fasilitas */}
          {destination.facilities?.length > 0 && (
            <div className="mt-6">
              <h2 className="text-lg font-bold text-slate-900">Fasilitas Tersedia</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {destination.facilities.map((fac, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-primary-600" />
                    {fac}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Peta Leaflet */}
          <div className="mt-8">
            <h2 className="mb-3 text-lg font-bold text-slate-900">Lokasi di Peta</h2>
            <div className="h-72 w-full overflow-hidden rounded-xl border border-slate-200">
              <MapContainer
                center={[destination.latitude, destination.longitude]}
                zoom={13}
                scrollWheelZoom={false}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[destination.latitude, destination.longitude]}>
                  <Popup>
                    <strong>{destination.name}</strong>
                    <br />
                    {destination.city}, {destination.province}
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Ulasan & Rating */}
      <ReviewSection
        destinationId={destination.id}
        onReviewSubmitted={fetchDetail}
      />

      {/* Wisata Serupa */}
      {destination.similar?.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold text-slate-900">Wisata Serupa</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destination.similar.map((item) => (
              <DestinationCard key={item.id} destination={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
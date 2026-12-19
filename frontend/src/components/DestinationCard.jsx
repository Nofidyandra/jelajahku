import { Link } from 'react-router-dom';
import { MapPin, Star, ArrowUpRight } from 'lucide-react';
import { formatRupiah } from '../utils/format';

export default function DestinationCard({ destination }) {
  const image =
    destination.images?.[0] ||
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800';

  return (
    <Link
      to={`/wisata/${destination.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary-200 hover:shadow-elevated"
    >
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200">
        <img
          src={image}
          alt={destination.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />

        {/* Kategori */}
        {destination.category_name && (
          <span className="absolute left-3.5 top-3.5 rounded-full border border-white/25 bg-slate-950/45 px-3 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-md">
            {destination.category_name}
          </span>
        )}

        {/* Rating */}
        <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-900 shadow-sm backdrop-blur-sm">
          <Star className="h-3.5 w-3.5 fill-accent-500 text-accent-500" />
          {Number(destination.rating_avg || 0).toFixed(1)}
        </span>

        {/* Jarak (jika tampil di Wisata Terdekat) */}
        {destination.distance_km !== undefined && (
          <span className="absolute bottom-3 left-3.5 rounded-full bg-accent-500/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
            {Number(destination.distance_km).toFixed(1)} km
          </span>
        )}
      </div>

      {/* Konten */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-accent-600" />
          <span className="line-clamp-1">
            {destination.city}, {destination.province}
          </span>
        </div>

        <h3 className="mt-1.5 line-clamp-1 font-serif text-lg font-bold text-slate-900 transition-colors group-hover:text-primary-700">
          {destination.name}
        </h3>

        <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500">
          {destination.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Tiket Masuk
            </p>
            <p className="text-sm font-bold text-primary-700">
              {formatRupiah(destination.ticket_price)}
            </p>
          </div>

          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-all group-hover:border-primary-700 group-hover:bg-primary-700 group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
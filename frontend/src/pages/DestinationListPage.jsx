import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { api } from '../lib/api';
import { useDebounce } from '../hooks/useDebounce';
import DestinationCard from '../components/DestinationCard';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import Pagination from '../components/ui/Pagination';
import EmptyState from '../components/ui/EmptyState';
import { DestinationCardSkeleton } from '../components/ui/Skeleton';

export default function DestinationListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(search, 400);

  const category = searchParams.get('category') || '';
  const province = searchParams.get('province') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'popular';
  const page = Number(searchParams.get('page')) || 1;

  const [categories, setCategories] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Jelajahi Wisata Indonesia — JelajahKu';
    api.get('/destinations/categories').then((res) => setCategories(res.data.data || []));
  }, []);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  useEffect(() => {
    updateParam('search', debouncedSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  useEffect(() => {
    const fetchList = async () => {
      setLoading(true);
      try {
        const res = await api.get('/destinations', {
          params: {
            search: searchParams.get('search') || '',
            category,
            province,
            maxPrice,
            sort,
            page,
            limit: 9,
          },
        });
        setDestinations(res.data.data || []);
        setMeta(res.data.meta || { total: 0, totalPages: 1 });
      } catch (err) {
        console.error('Gagal memuat daftar wisata:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchList();
  }, [searchParams, category, province, maxPrice, sort, page]);

  const resetFilters = () => {
    setSearch('');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Jelajahi Destinasi Wisata</h1>
          <p className="text-sm text-slate-500">
            Menampilkan {meta.total} tempat wisata di seluruh Indonesia
          </p>
        </div>

        <div className="w-full sm:w-52">
          <Select
            id="sort"
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            options={[
              { value: 'popular', label: 'Terpopuler' },
              { value: 'rating', label: 'Rating Tertinggi' },
              { value: 'cheapest', label: 'Tiket Termurah' },
              { value: 'newest', label: 'Terbaru' },
            ]}
          />
        </div>
      </div>

      {/* Bar Filter */}
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
            <SlidersHorizontal className="h-4 w-4 text-primary-700" /> Filter Pencarian
          </span>
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            id="search"
            placeholder="Cari nama wisata atau kota..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            id="category"
            placeholder="Semua Kategori"
            value={category}
            onChange={(e) => updateParam('category', e.target.value)}
            options={categories.map((c) => ({ value: c.slug, label: c.name }))}
          />
          <Input
            id="province"
            placeholder="Provinsi (mis. Bali, Lampung)"
            value={province}
            onChange={(e) => updateParam('province', e.target.value)}
          />
          <Select
            id="maxPrice"
            placeholder="Semua Harga Tiket"
            value={maxPrice}
            onChange={(e) => updateParam('maxPrice', e.target.value)}
            options={[
              { value: '0', label: 'Gratis' },
              { value: '25000', label: 'Maks Rp 25.000' },
              { value: '50000', label: 'Maks Rp 50.000' },
              { value: '150000', label: 'Maks Rp 150.000' },
            ]}
          />
        </div>
      </div>

      {/* Hasil Grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <DestinationCardSkeleton key={i} />
          ))}
        </div>
      ) : destinations.length === 0 ? (
        <EmptyState
          title="Destinasi tidak ditemukan"
          description="Coba ubah kata kunci atau reset filter pencarian Anda."
          actionLabel="Reset Filter"
          onAction={resetFilters}
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destinations.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
          <Pagination
            currentPage={page}
            totalPages={meta.totalPages}
            onPageChange={(p) => updateParam('page', String(p))}
          />
        </>
      )}
    </div>
  );
}
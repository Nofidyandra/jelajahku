import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, MapPin, Star, Compass, Upload, ExternalLink } from 'lucide-react';
import { api } from '../lib/api';
import { formatRupiah } from '../utils/format';
import { useToast } from '../components/ui/Toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';
import MapPicker from '../components/MapPicker';

const INITIAL_FORM = {
  name: '',
  slug: '',
  category_id: '',
  province: '',
  city: '',
  address: '',
  latitude: '-5.4292',
  longitude: '105.2610',
  ticket_price: '0',
  opening_hours: '08:00 - 17:00 WIB',
  facilities: 'Parkir, Toilet, Mushola',
  image_url: '',
  description: '',
  is_featured: false,
};

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');
}

export default function AdminDashboardPage() {
  const { addToast } = useToast();
  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [destRes, catRes] = await Promise.all([
        api.get('/destinations?limit=50&sort=newest'),
        api.get('/destinations/categories'),
      ]);
      setDestinations(destRes.data.data || []);
      setCategories(catRes.data.data || []);
    } catch {
      addToast('Gagal memuat data admin.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Panel Admin — JelajahKu';
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEditModal = (dest) => {
    setEditingId(dest.id);
    setForm({
      name: dest.name || '',
      slug: dest.slug || '',
      category_id: dest.category_id || '',
      province: dest.province || '',
      city: dest.city || '',
      address: dest.address || '',
      latitude: String(dest.latitude ?? '-5.4292'),
      longitude: String(dest.longitude ?? '105.2610'),
      ticket_price: String(dest.ticket_price ?? '0'),
      opening_hours: dest.opening_hours || '08:00 - 17:00 WIB',
      facilities: Array.isArray(dest.facilities) ? dest.facilities.join(', ') : '',
      image_url: dest.images?.[0] || '',
      description: dest.description || '',
      is_featured: Boolean(dest.is_featured),
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setForm(INITIAL_FORM);
  };

  const handleNameChange = (e) => {
    const name = e.target.value;
    setForm((prev) => ({
      ...prev,
      name,
      slug: editingId ? prev.slug : slugify(name),
    }));
  };

  const handleMapSelect = (lat, lng) => {
    setForm((prev) => ({
      ...prev,
      latitude: String(lat),
      longitude: String(lng),
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    try {
      const res = await api.post('/destinations/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, image_url: res.data.data.url }));
      addToast('Gambar berhasil diunggah!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Gagal mengunggah gambar.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim() || slugify(form.name),
        description: form.description.trim(),
        province: form.province.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        ticket_price: Number(form.ticket_price) || 0,
        opening_hours: form.opening_hours.trim() || '08:00 - 17:00 WIB',
        facilities: form.facilities
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        images: form.image_url.trim() ? [form.image_url.trim()] : [],
        category_id: form.category_id || null,
        is_featured: form.is_featured,
      };

      if (editingId) {
        await api.put(`/destinations/${editingId}`, payload);
        addToast('Destinasi berhasil diperbarui!', 'success');
      } else {
        await api.post('/destinations', payload);
        addToast('Destinasi baru berhasil ditambahkan!', 'success');
      }

      closeModal();
      fetchData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Gagal menyimpan destinasi.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Yakin ingin menghapus destinasi "${name}"?`)) return;

    try {
      await api.delete(`/destinations/${id}`);
      addToast(`"${name}" berhasil dihapus.`, 'success');
      setDestinations((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      addToast(err.response?.data?.message || 'Gagal menghapus destinasi.', 'error');
    }
  };

  const totalReviews = destinations.reduce((sum, d) => sum + Number(d.review_count || 0), 0);
  const avgRating =
    destinations.length > 0
      ? (
          destinations.reduce((sum, d) => sum + Number(d.rating_avg || 0), 0) /
          destinations.length
        ).toFixed(1)
      : '0.0';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Panel Admin JelajahKu</h1>
          <p className="text-sm text-slate-500">
            Kelola daftar destinasi wisata, harga tiket, dan foto lokasi.
          </p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="h-4 w-4" /> Tambah Destinasi
        </Button>
      </div>

      {/* Ringkasan Statistik */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Destinasi</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{destinations.length}</p>
            </div>
            <div className="rounded-xl bg-primary-50 p-3 text-primary-700">
              <Compass className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Ulasan Masuk</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{totalReviews}</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Star className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Rata-rata Rating</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{avgRating} / 5.0</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <MapPin className="h-6 w-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* Tabel Destinasi */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Destinasi</th>
                <th className="px-4 py-3.5">Kategori</th>
                <th className="px-4 py-3.5">Lokasi</th>
                <th className="px-4 py-3.5">Tiket</th>
                <th className="px-4 py-3.5">Rating</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Memuat data destinasi...
                  </td>
                </tr>
              ) : destinations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Belum ada destinasi. Klik &quot;Tambah Destinasi&quot; untuk mulai.
                  </td>
                </tr>
              ) : (
                destinations.map((dest) => (
                  <tr key={dest.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            dest.images?.[0] ||
                            'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200'
                          }
                          alt={dest.name}
                          className="h-10 w-14 shrink-0 rounded-lg bg-slate-200 object-cover"
                        />
                        <div>
                          <p className="line-clamp-1">{dest.name}</p>
                          {dest.is_featured && (
                            <Badge variant="accent" className="mt-0.5 text-[10px]">
                              Unggulan
                            </Badge>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="neutral">{dest.category_name || '-'}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {dest.city}, {dest.province}
                    </td>
                    <td className="px-4 py-3 font-medium text-primary-700">
                      {formatRupiah(dest.ticket_price)}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      ★ {Number(dest.rating_avg || 0).toFixed(1)} ({dest.review_count || 0})
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/wisata/${dest.slug}`}
                          title="Lihat Halaman"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-primary-700"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEditModal(dest)}
                          title="Edit Destinasi"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-amber-50 hover:text-amber-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(dest.id, dest.name)}
                          title="Hapus Destinasi"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Tambah / Edit Destinasi */}
      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editingId ? 'Edit Destinasi Wisata' : 'Tambah Destinasi Wisata Baru'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="name"
              label="Nama Destinasi"
              required
              placeholder="Contoh: Pantai Gigi Hiu"
              value={form.name}
              onChange={handleNameChange}
            />
            <Input
              id="slug"
              label="Slug URL"
              required
              placeholder="pantai-gigi-hiu"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              id="category_id"
              label="Kategori"
              placeholder="Pilih Kategori"
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
            />
            <Input
              id="province"
              label="Provinsi"
              required
              placeholder="Lampung"
              value={form.province}
              onChange={(e) => setForm({ ...form, province: e.target.value })}
            />
            <Input
              id="city"
              label="Kota / Kabupaten"
              required
              placeholder="Tanggamus"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </div>

          <Input
            id="address"
            label="Alamat Lengkap"
            placeholder="Desa Pegadungan, Kecamatan Kelumbayan"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="latitude"
              label="Latitude"
              type="number"
              step="any"
              required
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: e.target.value })}
            />
            <Input
              id="longitude"
              label="Longitude"
              type="number"
              step="any"
              required
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: e.target.value })}
            />
          </div>

          {/* Map Picker */}
          <MapPicker
            latitude={form.latitude}
            longitude={form.longitude}
            onChange={handleMapSelect}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="ticket_price"
              label="Harga Tiket (Rp)"
              type="number"
              min="0"
              required
              value={form.ticket_price}
              onChange={(e) => setForm({ ...form, ticket_price: e.target.value })}
            />
            <Input
              id="opening_hours"
              label="Jam Buka"
              placeholder="08:00 - 17:00 WIB"
              value={form.opening_hours}
              onChange={(e) => setForm({ ...form, opening_hours: e.target.value })}
            />
          </div>

          <Input
            id="facilities"
            label="Fasilitas (pisahkan dengan koma)"
            placeholder="Parkir, Toilet, Warung Makan, Spot Foto"
            value={form.facilities}
            onChange={(e) => setForm({ ...form, facilities: e.target.value })}
          />

          {/* Upload Gambar atau URL */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Foto Destinasi (Upload File atau Tempel URL)
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="image_url"
                placeholder="https://... atau upload file di samping"
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              />
              <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                <Upload className="h-4 w-4" />
                {uploading ? 'Mengunggah...' : 'Upload'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-slate-700">
              Deskripsi Destinasi
            </label>
            <textarea
              id="description"
              rows={3}
              required
              minLength={10}
              placeholder="Jelaskan daya tarik utama tempat wisata ini..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-200"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-primary-700 focus:ring-primary-500"
            />
            Tampilkan di Destinasi Unggulan (Beranda)
          </label>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={closeModal}>
              Batal
            </Button>
            <Button type="submit" isLoading={submitting}>
              {editingId ? 'Simpan Perubahan' : 'Simpan Destinasi'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
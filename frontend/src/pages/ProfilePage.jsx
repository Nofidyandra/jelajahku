import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, ShieldCheck, Heart, LogOut, Save } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

export default function ProfilePage() {
  const { user, isAdmin, refreshProfile, signOut } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.title = 'Profil Saya — JelajahKu';
    if (user?.full_name) {
      setFullName(user.full_name);
    }
  }, [user]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { full_name: fullName.trim() };
      if (password.trim()) {
        payload.password = password.trim();
      }

      await api.put('/auth/profile', payload);
      await refreshProfile();
      setPassword('');
      addToast('Profil berhasil diperbarui!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Gagal memperbarui profil.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    signOut();
    addToast('Anda telah keluar dari akun.', 'info');
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Profil Saya</h1>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Kartu Ringkasan Akun */}
        <Card className="p-6 text-center md:col-span-1">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-primary-700">
            <User className="h-8 w-8" />
          </div>

          <h2 className="mt-4 text-lg font-bold text-slate-900">{user?.full_name}</h2>
          <p className="mt-1 flex items-center justify-center gap-1 text-xs text-slate-500">
            <Mail className="h-3.5 w-3.5" /> {user?.email}
          </p>

          <div className="mt-3">
            <Badge variant={isAdmin ? 'accent' : 'primary'}>
              {isAdmin ? 'Administrator' : 'Wisatawan'}
            </Badge>
          </div>

          <div className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-left">
            <Link
              to="/favorit"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <Heart className="h-4 w-4 text-red-500" /> Wisata Favorit Saya
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-accent-700 hover:bg-amber-50"
              >
                <ShieldCheck className="h-4 w-4" /> Buka Panel Admin
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" /> Keluar Akun
            </button>
          </div>
        </Card>

        {/* Form Edit Profil */}
        <Card className="p-6 md:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">Edit Informasi Akun</h2>
          <p className="mt-1 text-sm text-slate-500">
            Perbarui nama tampilan atau ganti password akun Anda.
          </p>

          <form onSubmit={handleUpdate} className="mt-5 space-y-4">
            <Input
              id="email"
              label="Email (tidak dapat diubah)"
              type="email"
              value={user?.email || ''}
              disabled
              className="bg-slate-100 text-slate-500"
            />
            <Input
              id="full_name"
              label="Nama Lengkap"
              type="text"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <Input
              id="password"
              label="Password Baru (Opsional)"
              type="password"
              placeholder="Kosongkan jika tidak ingin mengganti password"
              helperText="Minimal 6 karakter jika ingin mengganti password."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <div className="pt-2">
              <Button type="submit" isLoading={saving}>
                <Save className="h-4 w-4" /> Simpan Perubahan
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
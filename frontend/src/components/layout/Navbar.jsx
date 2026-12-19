import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Compass, Heart, Menu, X, User, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, profile, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    setMenuOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-primary-700 font-semibold' : 'text-slate-600 hover:text-primary-700'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-heading text-xl font-extrabold text-primary-700">
          <Compass className="h-6 w-6 text-accent-600" aria-hidden="true" />
          JelajahKu
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Navigasi utama">
          <NavLink to="/" className={navLinkClass}>Beranda</NavLink>
          <NavLink to="/wisata" className={navLinkClass}>Jelajahi Wisata</NavLink>
          {user && (
            <NavLink to="/favorit" className={navLinkClass}>
              <span className="inline-flex items-center gap-1">
                <Heart className="h-4 w-4" /> Favorit
              </span>
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <span className="inline-flex items-center gap-1 text-accent-700">
                <ShieldCheck className="h-4 w-4" /> Admin
              </span>
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                to="/profil"
                className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <User className="h-4 w-4" />
                {profile?.full_name || 'Profil'}
              </Link>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" /> Keluar
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">Masuk</Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">Daftar</Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Buka menu navigasi"
          aria-expanded={menuOpen}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" onClick={() => setMenuOpen(false)} className={navLinkClass}>
              Beranda
            </NavLink>
            <NavLink to="/wisata" onClick={() => setMenuOpen(false)} className={navLinkClass}>
              Jelajahi Wisata
            </NavLink>
            {user && (
              <>
                <NavLink to="/favorit" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                  Favorit Saya
                </NavLink>
                <NavLink to="/profil" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                  Profil ({profile?.full_name || 'Wisatawan'})
                </NavLink>
              </>
            )}
            {isAdmin && (
              <NavLink to="/admin" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                Panel Admin
              </NavLink>
            )}
            <div className="mt-2 flex gap-2 border-t border-slate-100 pt-3">
              {user ? (
                <Button variant="outline" size="sm" onClick={handleLogout} className="w-full">
                  Keluar
                </Button>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">Masuk</Button>
                  </Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)} className="flex-1">
                    <Button variant="primary" size="sm" className="w-full">Daftar</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
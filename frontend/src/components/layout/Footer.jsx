import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:text-left">
        <div>
          <Link to="/" className="inline-flex items-center gap-2 font-heading text-lg font-extrabold text-primary-700">
            <Compass className="h-5 w-5 text-accent-600" />
            JelajahKu
          </Link>
          <p className="mt-1 text-sm text-slate-500">
            Panduan wisata domestik Indonesia yang ringan, jujur, dan informatif.
          </p>
        </div>
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} JelajahKu. Dibangun untuk wisatawan Indonesia.
        </p>
      </div>
    </footer>
  );
}
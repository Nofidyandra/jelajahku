import { Compass, AlertTriangle } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  type = 'empty',
  title = 'Belum ada data',
  description = 'Coba ubah filter atau kata kunci pencarian Anda.',
  actionLabel,
  onAction,
}) {
  const isError = type === 'error';

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <div
        className={`mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
          isError ? 'bg-red-50 text-red-600' : 'bg-primary-50 text-primary-700'
        }`}
      >
        {isError ? <AlertTriangle className="h-6 w-6" /> : <Compass className="h-6 w-6" />}
      </div>
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-600">{description}</p>
      {actionLabel && onAction && (
        <Button variant={isError ? 'danger' : 'primary'} size="sm" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
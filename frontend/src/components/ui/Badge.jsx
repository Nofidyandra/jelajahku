const STYLES = {
  primary: 'bg-primary-50 text-primary-800 border-primary-200',
  accent: 'bg-accent-50 text-accent-700 border-accent-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
};

export default function Badge({ children, variant = 'primary', className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
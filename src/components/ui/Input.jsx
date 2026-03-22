export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-sm font-medium text-dark-300">{label}</label>}
      <input
        className={`w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 transition-all duration-200 ${error ? 'border-danger-500/50 ring-1 ring-danger-500/30' : ''} ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-danger-400">{error}</p>}
    </div>
  );
}

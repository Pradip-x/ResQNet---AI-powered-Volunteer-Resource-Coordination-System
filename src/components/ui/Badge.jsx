const colorMap = {
  primary: 'bg-primary-500/20 text-primary-300 border-primary-500/30',
  success: 'bg-success-500/20 text-success-400 border-success-500/30',
  warning: 'bg-warning-500/20 text-warning-400 border-warning-500/30',
  danger: 'bg-danger-500/20 text-danger-400 border-danger-500/30',
  neutral: 'bg-dark-600/50 text-dark-300 border-dark-500/30',
};

export default function Badge({ children, color = 'primary', className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${colorMap[color] || colorMap.neutral} ${className}`}>
      {children}
    </span>
  );
}

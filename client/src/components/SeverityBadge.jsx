const SEVERITY_STYLES = {
  critical: 'bg-red-500/10 text-red-300 ring-red-500/30',
  high: 'bg-red-500/10 text-red-300 ring-red-500/30',
  medium: 'bg-amber-500/10 text-amber-300 ring-amber-500/30',
  low: 'bg-white/5 text-violet-200/70 ring-white/10',
  info: 'bg-white/5 text-violet-200/70 ring-white/10',
};

const DOT_STYLES = {
  critical: 'bg-red-400',
  high: 'bg-red-400',
  medium: 'bg-amber-400',
  low: 'bg-violet-300/60',
  info: 'bg-violet-300/60',
};

export default function SeverityBadge({ severity }) {
  const style = SEVERITY_STYLES[severity] || SEVERITY_STYLES.info;
  const dot = DOT_STYLES[severity] || DOT_STYLES.info;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset capitalize ${style}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {severity}
    </span>
  );
}

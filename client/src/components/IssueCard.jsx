import SeverityBadge from './SeverityBadge';

const CATEGORY_LABELS = {
  bug: 'Bug',
  security: 'Security',
  style: 'Style',
  performance: 'Performance',
  best_practice: 'Best Practice',
};

const ACCENT_BAR = {
  critical: 'before:bg-red-500',
  high: 'before:bg-red-500',
  medium: 'before:bg-amber-500',
  low: 'before:bg-violet-400/40',
  info: 'before:bg-violet-400/40',
};

export default function IssueCard({ issue }) {
  const accent = ACCENT_BAR[issue.severity] || ACCENT_BAR.info;
  return (
    <div
      className={`relative overflow-hidden border border-violet-500/10 rounded-xl p-4 pl-5 bg-white/[0.03] hover:bg-white/[0.05] hover:border-violet-500/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 transition-all before:absolute before:left-0 before:top-0 before:h-full before:w-1 ${accent}`}
    >
      <div className="flex items-center gap-2 flex-wrap mb-2.5">
        <SeverityBadge severity={issue.severity} />
        <span className="text-xs font-medium text-violet-200/60 bg-white/5 px-2 py-0.5 rounded-full">
          {CATEGORY_LABELS[issue.category] || issue.category}
        </span>
        {issue.line != null && (
          <span className="text-xs text-violet-200/40 font-mono">Line {issue.line}</span>
        )}
      </div>
      <p className="text-sm text-violet-50/90 leading-relaxed">{issue.message}</p>
      {issue.suggestion && (
        <div className="mt-3">
          <p className="text-xs font-medium text-violet-200/50 mb-1">Suggested fix</p>
          <pre className="text-xs bg-[#0d0a1a] text-violet-100/90 border border-violet-500/10 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap leading-relaxed">
            {issue.suggestion}
          </pre>
        </div>
      )}
    </div>
  );
}

import IssueCard from './IssueCard';

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low', 'info'];

export default function ReviewResult({ result }) {
  const counts = result.issueCountBySeverity || {};

  return (
    <div className="space-y-6">
      <div className="bg-white/[0.03] border border-violet-500/10 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <h2 className="text-sm font-semibold text-violet-200/80 uppercase tracking-wide">
            Summary
          </h2>
          <div className="flex gap-3 text-xs text-violet-200/50">
            {SEVERITY_ORDER.filter((s) => counts[s] > 0).map((s) => (
              <span key={s} className="capitalize">
                <span className="font-semibold text-violet-100">{counts[s]}</span> {s}
              </span>
            ))}
          </div>
        </div>
        <p className="text-sm text-violet-50/90 leading-relaxed">{result.summary}</p>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-violet-200/80 uppercase tracking-wide mb-3">
          Issues ({result.issues.length})
        </h2>
        {result.issues.length === 0 ? (
          <div className="bg-white/[0.03] border border-violet-500/10 rounded-xl p-8 text-center">
            <p className="text-sm text-violet-200/50">No issues found. Nice and clean.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {result.issues.map((issue, i) => (
              <IssueCard key={i} issue={issue} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

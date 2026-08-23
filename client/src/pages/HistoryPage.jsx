import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReviewsApi } from '../api/useReviewsApi';
import SeverityBadge from '../components/SeverityBadge';

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low', 'info'];

function formatDate(value) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function HistoryPage() {
  const { listReviews } = useReviewsApi();
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    listReviews()
      .then(setReviews)
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white tracking-tight">History</h1>
        <p className="text-sm text-violet-200/50 mt-1">Your past code reviews.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-200 rounded-xl px-4 py-3.5 text-sm">
          {error}
        </div>
      )}

      {!error && reviews === null && (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-16 bg-white/[0.03] border border-violet-500/10 rounded-xl animate-pulse"
            />
          ))}
        </div>
      )}

      {reviews && reviews.length === 0 && (
        <div className="bg-white/[0.03] border border-violet-500/10 rounded-2xl p-12 text-center">
          <p className="text-sm text-violet-200/50">No reviews yet.</p>
          <Link
            to="/"
            className="inline-block mt-3 text-sm font-medium text-violet-400 hover:text-violet-300"
          >
            Run your first review &rarr;
          </Link>
        </div>
      )}

      {reviews && reviews.length > 0 && (
        <div className="bg-white/[0.03] border border-violet-500/10 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-violet-500/10 bg-white/[0.02]">
                  <th className="px-5 py-3 text-left font-medium text-violet-200/50 text-xs uppercase tracking-wide">
                    Filename
                  </th>
                  <th className="px-5 py-3 text-left font-medium text-violet-200/50 text-xs uppercase tracking-wide">
                    Created
                  </th>
                  <th className="px-5 py-3 text-left font-medium text-violet-200/50 text-xs uppercase tracking-wide">
                    Issues
                  </th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-violet-500/5">
                {reviews.map((review) => (
                  <tr
                    key={review._id}
                    onClick={() => navigate(`/history/${review._id}`)}
                    className="group hover:bg-white/[0.04] transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-4">
                      <Link
                        to={`/history/${review._id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-violet-50 font-medium group-hover:text-violet-300 transition-colors"
                      >
                        {review.filename || 'untitled'}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-violet-200/50 whitespace-nowrap">
                      {formatDate(review.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-1.5 flex-wrap items-center">
                        {SEVERITY_ORDER.filter(
                          (s) => (review.issueCountBySeverity || {})[s] > 0
                        ).map((severity) => (
                          <span key={severity} className="inline-flex items-center gap-1">
                            <SeverityBadge severity={severity} />
                            <span className="text-xs text-violet-200/40">
                              &times;{review.issueCountBySeverity[severity]}
                            </span>
                          </span>
                        ))}
                        {Object.values(review.issueCountBySeverity || {}).every(
                          (c) => c === 0
                        ) && <span className="text-xs text-violet-200/40">None</span>}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <svg
                        className="h-4 w-4 text-violet-300/0 group-hover:text-violet-300/60 transition-colors inline-block"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

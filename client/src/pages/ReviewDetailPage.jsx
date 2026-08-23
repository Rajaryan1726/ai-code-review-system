import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useReviewsApi } from '../api/useReviewsApi';
import ReviewResult from '../components/ReviewResult';

export default function ReviewDetailPage() {
  const { getReviewById } = useReviewsApi();
  const { id } = useParams();
  const [review, setReview] = useState(null);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setReview(null);
    setError(null);
    setNotFound(false);

    getReviewById(id)
      .then(setReview)
      .catch((err) => {
        if (err.message === 'Review not found') {
          setNotFound(true);
        } else {
          setError(err.message);
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <Link
        to="/history"
        className="inline-flex items-center gap-1 text-sm text-violet-200/50 hover:text-white transition-colors mb-4"
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back to history
      </Link>

      <h1 className="text-2xl font-bold text-white tracking-tight mb-6">
        {review?.filename || 'Review Detail'}
      </h1>

      {notFound && (
        <div className="bg-white/[0.03] border border-violet-500/10 rounded-2xl p-12 text-center">
          <p className="text-sm text-violet-200/50">Review not found.</p>
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-200 rounded-xl px-4 py-3.5 text-sm">
          {error}
        </div>
      )}

      {!review && !notFound && !error && (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-20 bg-white/[0.03] border border-violet-500/10 rounded-xl animate-pulse"
            />
          ))}
        </div>
      )}

      {review && (
        <div className="space-y-6">
          <ReviewResult result={review} />

          <div>
            <h2 className="text-sm font-semibold text-violet-200/80 uppercase tracking-wide mb-3">
              Original Code
            </h2>
            <pre className="text-xs bg-[#0d0a1a] text-violet-100/90 border border-violet-500/10 rounded-xl p-4 overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {review.code}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

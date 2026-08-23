import { useState } from 'react';
import { useReviewsApi } from '../api/useReviewsApi';
import ReviewResult from '../components/ReviewResult';
import Spinner from '../components/Spinner';

export default function ReviewPage() {
  const { createReview } = useReviewsApi();
  const [code, setCode] = useState('');
  const [filename, setFilename] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await createReview({ code, filename: filename || undefined });
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Review your code
        </h1>
        <p className="text-sm text-violet-200/50 mt-1">
          Paste a snippet and get instant AI-powered feedback on bugs, security,
          style, and performance.
        </p>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-3 bg-red-500/10 border border-red-500/20 text-red-200 rounded-xl px-4 py-3.5 text-sm">
          <svg
            className="h-5 w-5 flex-shrink-0 text-red-400 mt-0.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white/[0.03] border border-violet-500/10 rounded-2xl p-6 space-y-5 mb-8"
      >
        <div>
          <label
            htmlFor="filename"
            className="block text-sm font-medium text-violet-100/90 mb-1.5"
          >
            Filename <span className="text-violet-200/40 font-normal">(optional)</span>
          </label>
          <input
            id="filename"
            type="text"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            placeholder="e.g. utils.js"
            className="w-full bg-white/5 border border-violet-500/15 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-violet-200/30 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-shadow"
          />
        </div>

        <div>
          <label
            htmlFor="code"
            className="block text-sm font-medium text-violet-100/90 mb-1.5"
          >
            Code
          </label>
          <textarea
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={16}
            placeholder="Paste your code here..."
            className="w-full bg-white/5 border border-violet-500/15 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white placeholder:text-violet-200/30 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-shadow"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 bg-violet-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium disabled:opacity-60 disabled:cursor-not-allowed hover:bg-violet-500 active:bg-violet-700 transition-colors shadow-sm shadow-violet-900/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0a1a]"
        >
          {loading && <Spinner />}
          {loading ? 'Reviewing...' : 'Review Code'}
        </button>
      </form>

      {result && <ReviewResult result={result} />}
    </div>
  );
}

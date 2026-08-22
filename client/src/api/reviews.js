const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

async function request(path, options) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    // no JSON body
  }

  if (!res.ok) {
    throw new Error(data?.error || `Request failed with status ${res.status}`);
  }

  return data;
}

export function createReview({ code, filename, language }) {
  return request('/api/reviews', {
    method: 'POST',
    body: JSON.stringify({ code, filename, language }),
  });
}

export function listReviews() {
  return request('/api/reviews');
}

export function getReviewById(id) {
  return request(`/api/reviews/${id}`);
}

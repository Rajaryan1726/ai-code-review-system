const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

async function request(path, options = {}, token) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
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

export function createReview({ code, filename, language }, token) {
  return request(
    '/api/reviews',
    {
      method: 'POST',
      body: JSON.stringify({ code, filename, language }),
    },
    token
  );
}

export function listReviews(token) {
  return request('/api/reviews', {}, token);
}

export function getReviewById(id, token) {
  return request(`/api/reviews/${id}`, {}, token);
}

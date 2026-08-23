import { useCallback } from 'react';
import { useAuth } from '@clerk/react';
import { createReview, listReviews, getReviewById } from './reviews.js';

/**
 * Wraps the plain reviews.js API functions with the current Clerk session
 * token, attached as "Authorization: Bearer <token>" on every request -
 * required now that the server's /api/reviews routes reject unauthenticated
 * requests. Must be called from within a component/hook rendered inside
 * <ClerkProvider>.
 */
export function useReviewsApi() {
  const { getToken } = useAuth();

  const create = useCallback(
    async (input) => {
      const token = await getToken();
      return createReview(input, token);
    },
    [getToken]
  );

  const list = useCallback(async () => {
    const token = await getToken();
    return listReviews(token);
  }, [getToken]);

  const getById = useCallback(
    async (id) => {
      const token = await getToken();
      return getReviewById(id, token);
    },
    [getToken]
  );

  return { createReview: create, listReviews: list, getReviewById: getById };
}

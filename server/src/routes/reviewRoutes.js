import { Router } from 'express';
import { createReview, listReviews, getReviewById } from '../controllers/reviewController.js';

const router = Router();

router.post('/', createReview);
router.get('/', listReviews);
router.get('/:id', getReviewById);

export default router;

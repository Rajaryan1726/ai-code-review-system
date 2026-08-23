import { Router } from 'express';
import { createReview, listReviews, getReviewById } from '../controllers/reviewController.js';
import authenticate from '../middleware/authenticate.js';

const router = Router();

router.use(authenticate);

router.post('/', createReview);
router.get('/', listReviews);
router.get('/:id', getReviewById);

export default router;

import { reviewCodeWithStaticAnalysis } from '../core/reviewEngine.js';
import Review from '../models/Review.js';

export async function createReview(req, res, next) {
  try {
    const { code, filename, language } = req.body;

    const result = await reviewCodeWithStaticAnalysis({ code, filename, language });

    const savedDoc = await new Review({ ...result, code }).save();

    res.status(201).json({ id: savedDoc._id, ...result });
  } catch (err) {
    next(err);
  }
}

export async function listReviews(req, res, next) {
  try {
    const reviews = await Review.find()
      .select('-code')
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json(reviews);
  } catch (err) {
    next(err);
  }
}

export async function getReviewById(req, res, next) {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    res.status(200).json(review);
  } catch (err) {
    next(err);
  }
}

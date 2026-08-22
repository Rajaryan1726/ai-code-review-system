import mongoose from 'mongoose';

const issueSchema = new mongoose.Schema(
  {
    line: { type: Number },
    category: {
      type: String,
      enum: ['bug', 'security', 'style', 'performance', 'best_practice'],
    },
    severity: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low', 'info'],
    },
    message: { type: String },
    suggestion: { type: String },
    source: { type: String },
  },
  { _id: false }
);

const reviewSchema = new mongoose.Schema({
  filename: { type: String, default: null },
  language: { type: String, default: null },
  code: { type: String, required: true, index: false },
  summary: { type: String },
  issues: { type: [issueSchema], default: [] },
  issueCountBySeverity: { type: mongoose.Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Review', reviewSchema);

import { reviewCodeWithStaticAnalysis } from '../core/reviewEngine.js';
import {
  getPullRequestFiles,
  postPullRequestComment,
  formatReviewAsMarkdown,
  MAX_FILES_PER_REVIEW,
} from '../services/githubService.js';

const ACTIONABLE_ACTIONS = new Set(['opened', 'synchronize']);

export async function handleGithubWebhook(req, res, next) {
  let payload;
  try {
    payload = JSON.parse(req.body.toString('utf8'));
  } catch (err) {
    return next(err);
  }

  const eventType = req.get('X-GitHub-Event');

  if (eventType !== 'pull_request' || !ACTIONABLE_ACTIONS.has(payload.action)) {
    return res.status(200).json({ message: 'Event ignored' });
  }

  const owner = payload.repository.owner.login;
  const repo = payload.repository.name;
  const pullNumber = payload.pull_request.number;

  res.status(202).json({ message: 'Review queued' });

  reviewPullRequest(owner, repo, pullNumber).catch((err) => {
    console.error(`Failed to review PR #${pullNumber} in ${owner}/${repo}:`, err);
  });
}

async function reviewPullRequest(owner, repo, pullNumber) {
  const files = await getPullRequestFiles(owner, repo, pullNumber);
  const reviewableFiles = files.filter((file) => file.patch);

  if (reviewableFiles.length === 0) {
    return;
  }

  const filesToReview = reviewableFiles.slice(0, MAX_FILES_PER_REVIEW);
  const skippedFileCount = reviewableFiles.length - filesToReview.length;

  const reviewResultsByFile = [];
  for (const file of filesToReview) {
    try {
      const result = await reviewCodeWithStaticAnalysis({
        code: file.patch,
        filename: file.filename,
      });
      reviewResultsByFile.push({ filename: file.filename, result });
    } catch (err) {
      console.error(`Failed to review ${file.filename} in ${owner}/${repo}#${pullNumber}:`, err);
      reviewResultsByFile.push({
        filename: file.filename,
        result: { issues: [], error: err.message },
      });
    }
  }

  const comment = formatReviewAsMarkdown(reviewResultsByFile, { skippedFileCount });
  await postPullRequestComment(owner, repo, pullNumber, comment);
}

export default handleGithubWebhook;

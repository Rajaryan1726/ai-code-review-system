import { Octokit } from '@octokit/rest';
import config from '../config/index.js';

const octokit = new Octokit({ auth: config.githubToken });

export const MAX_FILES_PER_REVIEW = 20;

const SKIPPED_EXTENSIONS = new Set([
  '.md',
  '.json',
  '.lock',
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.svg',
  '.ico',
  '.yml',
  '.yaml',
]);

const SEVERITY_EMOJI = {
  critical: '🔴',
  high: '🔴',
  medium: '🟡',
  low: '⚪',
  info: '⚪',
};

function isReviewableFile(filename) {
  const match = filename.match(/\.[^./\\]+$/);
  const ext = match ? match[0].toLowerCase() : '';
  return !SKIPPED_EXTENSIONS.has(ext);
}

export async function getPullRequestFiles(owner, repo, pullNumber) {
  const { data } = await octokit.pulls.listFiles({
    owner,
    repo,
    pull_number: pullNumber,
  });

  return data
    .filter((file) => file.status !== 'removed')
    .filter((file) => isReviewableFile(file.filename))
    .map((file) => ({
      filename: file.filename,
      patch: file.patch,
      status: file.status,
    }));
}

export async function postPullRequestComment(owner, repo, pullNumber, body) {
  await octokit.issues.createComment({
    owner,
    repo,
    issue_number: pullNumber,
    body,
  });
}

export function formatReviewAsMarkdown(reviewResultsByFile, { skippedFileCount = 0 } = {}) {
  const totalIssues = reviewResultsByFile.reduce(
    (sum, { result }) => sum + (result.issues?.length || 0),
    0
  );
  const hasFailures = reviewResultsByFile.some(({ result }) => result.error);

  const lines = ['## 🤖 AI Code Review', ''];

  const skippedNote =
    skippedFileCount > 0
      ? `_Note: ${skippedFileCount} additional changed file(s) were not reviewed (limit: ${MAX_FILES_PER_REVIEW} files per PR)._`
      : null;

  if (totalIssues === 0 && !hasFailures) {
    lines.push('No issues found ✅');
    if (skippedNote) {
      lines.push('');
      lines.push(skippedNote);
    }
    return lines.join('\n');
  }

  for (const { filename, result } of reviewResultsByFile) {
    lines.push(`### \`${filename}\``);
    lines.push('');

    if (result.error) {
      lines.push(`⚠️ Review failed for this file: ${result.error}`);
      lines.push('');
      continue;
    }

    lines.push(result.summary || '_No summary provided._');
    lines.push('');

    if (!result.issues || result.issues.length === 0) {
      lines.push('No issues found ✅');
      lines.push('');
      continue;
    }

    for (const issue of result.issues) {
      const emoji = SEVERITY_EMOJI[issue.severity] || '⚪';
      const lineInfo = issue.line != null ? ` (line ${issue.line})` : '';
      lines.push(`- ${emoji} **${issue.severity}** ${issue.category}${lineInfo}: ${issue.message}`);
      if (issue.suggestion) {
        lines.push(`  - 💡 ${issue.suggestion}`);
      }
    }
    lines.push('');
  }

  if (skippedNote) {
    lines.push(skippedNote);
  }

  return lines.join('\n');
}

import crypto from 'node:crypto';
import config from '../config/index.js';

export function verifyGithubSignature(req, res, next) {
  if (!config.githubWebhookSecret) {
    return res.status(500).json({
      error: 'Webhook cannot be verified: GITHUB_WEBHOOK_SECRET is not configured',
    });
  }

  const signatureHeader = req.get('X-Hub-Signature-256');

  if (!signatureHeader) {
    return res.status(401).json({ error: 'Missing X-Hub-Signature-256 header' });
  }

  const expectedSignature =
    'sha256=' +
    crypto
      .createHmac('sha256', config.githubWebhookSecret)
      .update(req.body)
      .digest('hex');

  const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
  const actualBuffer = Buffer.from(signatureHeader, 'utf8');

  const isValid =
    expectedBuffer.length === actualBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, actualBuffer);

  if (!isValid) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  next();
}

export default verifyGithubSignature;

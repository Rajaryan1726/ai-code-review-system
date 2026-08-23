import crypto from 'node:crypto';
import { getAuth } from '@clerk/express';
import config from '../config/index.js';

function timingSafeEqualStrings(a, b) {
  const bufferA = Buffer.from(a, 'utf8');
  const bufferB = Buffer.from(b, 'utf8');
  return bufferA.length === bufferB.length && crypto.timingSafeEqual(bufferA, bufferB);
}

export function authenticate(req, res, next) {
  // 1. A valid Clerk session - clerkMiddleware() (mounted globally in
  // app.js) parses the Authorization: Bearer <token> header or the
  // session cookie and populates req.auth before this middleware runs.
  const auth = getAuth(req);
  if (auth?.userId) {
    return next();
  }

  // 2. A valid API key (for non-browser callers like the CLI, which has
  // no Clerk session). Timing-safe comparison, same reasoning as the
  // webhook signature check - a plain === leaks timing information about
  // how many leading characters matched.
  const providedKey = req.get('x-api-key');
  if (providedKey && timingSafeEqualStrings(providedKey, config.cliApiKey)) {
    return next();
  }

  return res.status(401).json({ error: 'Unauthorized' });
}

export default authenticate;

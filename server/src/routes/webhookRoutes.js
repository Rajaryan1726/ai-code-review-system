import { Router } from 'express';
import express from 'express';
import verifyGithubSignature from '../middleware/verifyGithubSignature.js';
import handleGithubWebhook from '../controllers/webhookController.js';

const router = Router();

router.post(
  '/github',
  express.raw({ type: 'application/json' }),
  verifyGithubSignature,
  handleGithubWebhook
);

export default router;

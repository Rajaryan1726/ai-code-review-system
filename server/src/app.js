import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { clerkMiddleware } from '@clerk/express';
import config from './config/index.js';
import connectDB from './config/db.js';
import reviewRoutes from './routes/reviewRoutes.js';
import webhookRoutes from './routes/webhookRoutes.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(morgan('dev'));

// Parses the Authorization: Bearer <token> header / session cookie and
// populates req.auth for getAuth(req) in middleware/authenticate.js. Doesn't
// touch the request body, so it's safe to mount before the webhook route's
// raw-body parsing, and it doesn't reject anything by itself - routes that
// don't use authenticate() (e.g. /health, /api/webhooks) are unaffected.
app.use(clerkMiddleware());

// Mounted before express.json() so the webhook route can access the raw
// request body (required to verify the GitHub HMAC signature).
app.use('/api/webhooks', webhookRoutes);

app.use(express.json({ limit: '1mb' }));

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/reviews', reviewRoutes);

app.use(errorHandler);

connectDB().then(() => {
  app.listen(config.port, () => {
    console.log(`Server listening on port ${config.port}`);
  });
});

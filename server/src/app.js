import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import config from './config/index.js';
import connectDB from './config/db.js';
import reviewRoutes from './routes/reviewRoutes.js';
import webhookRoutes from './routes/webhookRoutes.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(morgan('dev'));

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

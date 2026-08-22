import 'dotenv/config';

function parseIntSafe(value, fallback) {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}

const openaiApiKey = process.env.OPENAI_API_KEY;

if (!openaiApiKey || openaiApiKey.trim() === '') {
  throw new Error(
    'OPENAI_API_KEY is missing. Copy .env.example to .env and add your key.'
  );
}

export const config = {
  port: parseIntSafe(process.env.PORT, 5000),
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/ai_code_review',
  openaiApiKey,
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  maxCodeChars: parseIntSafe(process.env.MAX_CODE_CHARS, 20000),
  requestTimeoutMs: parseIntSafe(process.env.REQUEST_TIMEOUT_MS, 60000),
  githubWebhookSecret: process.env.GITHUB_WEBHOOK_SECRET,
  githubToken: process.env.GITHUB_TOKEN,
};

export default config;

import { test, mock } from 'node:test';
import assert from 'node:assert/strict';

const mockCreate = mock.fn(async () => ({
  choices: [
    {
      message: {
        content: JSON.stringify({
          summary: 'The code has a couple of issues worth addressing.',
          issues: [
            {
              line: 3,
              category: 'bug',
              severity: 'high',
              message: 'Off-by-one error in loop bound.',
              suggestion: 'Use < instead of <=.',
            },
            {
              line: null,
              category: 'style',
              severity: 'low',
              message: 'Missing semicolon.',
              suggestion: null,
            },
            {
              line: 10,
              category: 'security',
              severity: 'high',
              message: 'Unsanitized input passed to eval.',
              suggestion: 'Avoid eval entirely.',
            },
          ],
        }),
      },
    },
  ],
}));

mock.module('openai', {
  defaultExport: class OpenAI {
    chat = {
      completions: {
        create: mockCreate,
      },
    };
  },
});

mock.module('../config/index.js', {
  namedExports: {
    config: {
      port: 5000,
      mongoUri: 'mongodb://localhost:27017/ai_code_review',
      openaiApiKey: 'test-key',
      openaiModel: 'gpt-4o-mini',
      maxCodeChars: 20000,
      requestTimeoutMs: 60000,
      githubWebhookSecret: undefined,
      githubToken: undefined,
    },
  },
});

const { reviewCode } = await import('./reviewEngine.js');

test('reviewCode throws on empty code', async () => {
  await assert.rejects(() => reviewCode({ code: '' }), /code must not be empty/);
  await assert.rejects(() => reviewCode({ code: '   ' }), /code must not be empty/);
});

test('reviewCode throws when code exceeds maxCodeChars', async () => {
  const bigCode = 'a'.repeat(20001);
  await assert.rejects(() => reviewCode({ code: bigCode }), /code too large: 20001 chars \(max 20000\)/);
});

test('reviewCode maps a valid mocked LLM response into the expected shape', async () => {
  const result = await reviewCode({ code: 'for (let i = 0; i <= n; i++) {}', filename: 'loop.js' });

  assert.equal(result.filename, 'loop.js');
  assert.equal(result.summary, 'The code has a couple of issues worth addressing.');
  assert.equal(result.issues.length, 3);

  assert.equal(result.issues[0].line, 3);
  assert.equal(result.issues[0].source, 'llm');
  assert.equal(result.issues[1].line, null);
  assert.equal(result.issues[1].suggestion, null);

  assert.deepEqual(result.issueCountBySeverity, {
    critical: 0,
    high: 2,
    medium: 0,
    low: 1,
    info: 0,
  });
});

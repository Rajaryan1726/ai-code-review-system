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

const { reviewCode, reviewCodeWithStaticAnalysis } = await import('./reviewEngine.js');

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

test('reviewCodeWithStaticAnalysis flags a hardcoded secret via static analysis even when the LLM finds nothing', async () => {
  mockCreate.mock.mockImplementationOnce(async () => ({
    choices: [
      {
        message: {
          content: JSON.stringify({ summary: 'No issues found.', issues: [] }),
        },
      },
    ],
  }));

  const code =
    'const apiKey = "sk-abc123reallylooooongrealisticsecretvalue1234567890";\nmodule.exports = { apiKey };\n';

  const result = await reviewCodeWithStaticAnalysis({ code, filename: 'secret.js' });

  const secretIssues = result.issues.filter(
    (issue) => issue.source === 'eslint' && issue.category === 'security'
  );

  // Both the entropy-based rule (no-secrets/no-secrets) and the pattern-based
  // rule (no-secrets/no-pattern-match) fire on this string - that's expected
  // overlap, not a bug.
  assert.equal(secretIssues.length, 2, 'expected static analysis to flag the hardcoded secret');
  assert.ok(secretIssues.every((issue) => issue.severity === 'critical'));
  assert.equal(result.issueCountBySeverity.critical, 2);
});

test('reviewCodeWithStaticAnalysis returns a critical bug issue for syntactically invalid code without crashing', async () => {
  const badCode = 'function foo( {\n  return 1\n';

  const result = await reviewCodeWithStaticAnalysis({ code: badCode, filename: 'bad.js' });

  const syntaxIssue = result.issues.find(
    (issue) => issue.source === 'eslint' && issue.message.startsWith('Syntax error')
  );

  assert.ok(syntaxIssue, 'expected a static-analysis syntax error issue');
  assert.equal(syntaxIssue.category, 'bug');
  assert.equal(syntaxIssue.severity, 'critical');
});

test('reviewCodeWithStaticAnalysis recomputes issueCountBySeverity across combined LLM + static issues', async () => {
  const code =
    'const apiKey = "sk-abc123reallylooooongrealisticsecretvalue1234567890";\nmodule.exports = { apiKey };\n';

  const result = await reviewCodeWithStaticAnalysis({ code, filename: 'combo.js' });

  // Default mocked LLM response (from the module-level mockCreate) contributes
  // 2 high + 1 low. Static analysis contributes 2 critical issues for the
  // hardcoded secret (entropy rule + pattern rule both fire). issueCountBySeverity
  // must reflect BOTH sources combined, not just the LLM's or just static
  // analysis's own count.
  assert.equal(result.issues.length, 5);
  assert.deepEqual(result.issueCountBySeverity, {
    critical: 2,
    high: 2,
    medium: 0,
    low: 1,
    info: 0,
  });
});

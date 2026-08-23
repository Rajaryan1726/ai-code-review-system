import { Linter } from 'eslint';
import js from '@eslint/js';
import security from 'eslint-plugin-security';
import noSecrets from 'eslint-plugin-no-secrets';

const SECRET_RULE_IDS = new Set([
  'no-secrets/no-secrets',
  'no-secrets/no-pattern-match',
]);

// Known secret formats, matched regardless of the entropy heuristic used by
// no-secrets/no-secrets (which can miss short or non-random-looking keys).
const SECRET_PATTERNS = {
  'OpenAI API key': 'sk-[A-Za-z0-9_-]{10,}',
  'Stripe secret key': 'sk_live_[A-Za-z0-9]{10,}',
  'GitHub token': 'gh[pousr]_[A-Za-z0-9]{20,}',
  'GitHub fine-grained PAT': 'github_pat_[A-Za-z0-9_]{20,}',
  'AWS access key': 'AKIA[0-9A-Z]{16}',
};

// Common Node/browser globals so `require`, `module`, `process`, etc. in
// arbitrary reviewed snippets don't spuriously trigger no-undef - we're
// linting for real bugs/security issues, not environment mismatches.
const COMMON_GLOBALS = {
  module: 'writable',
  exports: 'writable',
  require: 'readonly',
  process: 'readonly',
  console: 'readonly',
  __dirname: 'readonly',
  __filename: 'readonly',
  global: 'readonly',
  Buffer: 'readonly',
  window: 'readonly',
  document: 'readonly',
  fetch: 'readonly',
};

const linter = new Linter();

const lintConfig = [
  js.configs.recommended,
  security.configs.recommended,
  {
    plugins: { 'no-secrets': noSecrets },
    rules: {
      'no-secrets/no-secrets': 'error',
      'no-secrets/no-pattern-match': ['error', { patterns: SECRET_PATTERNS }],
    },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: COMMON_GLOBALS,
    },
  },
];

function isSecurityRule(ruleId) {
  return typeof ruleId === 'string' && (ruleId.startsWith('security/') || SECRET_RULE_IDS.has(ruleId));
}

function mapSeverity(message) {
  if (SECRET_RULE_IDS.has(message.ruleId)) {
    return 'critical';
  }
  if (typeof message.ruleId === 'string' && message.ruleId.startsWith('security/')) {
    return 'high';
  }
  return message.severity === 2 ? 'medium' : 'low';
}

function mapCategory(message) {
  if (isSecurityRule(message.ruleId)) {
    return 'security';
  }
  return message.severity === 2 ? 'bug' : 'style';
}

function mapSuggestion(message) {
  if (message.suggestions && message.suggestions.length > 0) {
    return message.suggestions[0].desc;
  }
  if (message.fix) {
    return 'This issue can be auto-fixed by ESLint.';
  }
  return null;
}

function mapMessage(message) {
  if (message.fatal) {
    return {
      line: message.line ?? null,
      category: 'bug',
      severity: 'critical',
      message: `Syntax error: ${message.message}`,
      suggestion: null,
      source: 'eslint',
    };
  }

  return {
    line: message.line ?? null,
    category: mapCategory(message),
    severity: mapSeverity(message),
    message: message.message,
    suggestion: mapSuggestion(message),
    source: 'eslint',
  };
}

export async function runStaticAnalysis({ code, filename }) {
  const messages = linter.verify(code, lintConfig, filename || 'code.js');
  return messages.map(mapMessage);
}

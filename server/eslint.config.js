import js from '@eslint/js';
import security from 'eslint-plugin-security';
import noSecrets from 'eslint-plugin-no-secrets';

export default [
  js.configs.recommended,
  security.configs.recommended,
  {
    plugins: { 'no-secrets': noSecrets },
    rules: {
      'no-secrets/no-secrets': 'error',
      'no-secrets/no-pattern-match': [
        'error',
        {
          patterns: {
            'OpenAI API key': 'sk-[A-Za-z0-9_-]{10,}',
            'Stripe secret key': 'sk_live_[A-Za-z0-9]{10,}',
            'GitHub token': 'gh[pousr]_[A-Za-z0-9]{20,}',
            'GitHub fine-grained PAT': 'github_pat_[A-Za-z0-9_]{20,}',
            'AWS access key': 'AKIA[0-9A-Z]{16}',
          },
        },
      ],
    },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        module: 'writable',
        exports: 'writable',
        require: 'readonly',
        process: 'readonly',
        console: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        global: 'readonly',
        Buffer: 'readonly',
      },
    },
  },
];

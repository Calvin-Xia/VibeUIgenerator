import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const config = [
  ...nextVitals,
  ...nextTypescript,
  {
    // Build output and IDE artifacts are generated code; linting them buried
    // real findings and made `npm run lint` fail on files nobody edits.
    ignores: [
      '.next/**',
      '.open-next/**',
      '.vercel/**',
      '.wrangler/**',
      '.trae/**',
      'coverage/**',
      'node_modules/**',
      'out/**',
      '.output/**'
    ]
  },
  {
    files: ['next.config.js'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off'
    }
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off'
    }
  }
];

export default config;

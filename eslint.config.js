export default [
  {
    files: ['**/*.js'],
    languageOptions: {
      globals: { console: 'readonly', fetch: 'readonly', process: 'readonly' },
    },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': 'error',
      'no-unreachable': 'error',
      'no-duplicate-case': 'error',
      eqeqeq: 'error',
    },
  },
];

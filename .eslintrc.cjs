module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', 'dist-e2e', 'playwright-report', '.eslintrc.cjs'],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  settings: { react: { version: 'detect' } },
  plugins: ['react-refresh'],
  rules: {
    'no-restricted-globals': ['error', { name: 'fetch', message: 'Use request() from src/util/http.js.' }],
    'react/jsx-no-target-blank': 'off',
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true },
    ],
  },
  overrides: [{ files: ['src/util/http.js'], rules: { 'no-restricted-globals': 'off' } }, { files: ['e2e/**/*.js', 'config/**/*.js', '*.config.js'], env: { node: true, browser: false, es2022: true } }],
}

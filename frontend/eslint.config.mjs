import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import hooks from 'eslint-plugin-react-hooks';

export default [
  { ignores: ['node_modules/**', 'build/**', 'verification/**'] },
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest', sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, test: 'readonly', expect: 'readonly', beforeEach: 'readonly', afterEach: 'readonly' },
    },
    plugins: { react, 'react-hooks': hooks },
    settings: { react: { version: 'detect' } },
    rules: {
      ...js.configs.recommended.rules,
      ...react.configs.recommended.rules,
      'react/prop-types': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }],
    },
  },
  { files: ['src/components/fuel/FuelScene.jsx', 'src/components/fuel/FuelModel.jsx'], rules: { 'react/no-unknown-property': 'off' } },
  {
    files: ['src/components/fuel/BottleFinish.jsx'],
    rules: { 'react/no-unknown-property': ['error', { ignore: ['vertexShader', 'fragmentShader', 'uniforms'] }] },
  },
];

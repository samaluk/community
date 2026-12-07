import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite-plus'

export default defineConfig({
  fmt: {
    printWidth: 100,
    singleQuote: true,
    semi: false,
    trailingComma: 'all',
    sortTailwindcss: false,
    ignorePatterns: [
      '*.md',
      'apps/web/src/payload-types.ts',
      'apps/web/src/payload-generated-schema.ts',
      'apps/web/src/components/ui/**',
      'apps/web/src/migrations/**',
    ],
  },
  lint: {
    ignorePatterns: readFileSync(new URL('./.oxlintignore', import.meta.url), 'utf8')
      .trim()
      .split(/\r?\n/),
    options: {
      typeAware: true,
      typeCheck: true,
    },
    categories: {
      correctness: 'error',
      suspicious: 'error',
    },
    plugins: ['typescript', 'react', 'jsx-a11y', 'unicorn', 'node'],
    rules: {
      'node/no-process-env': 'error',
      'react/react-in-jsx-scope': 'off',
      'no-underscore-dangle': [
        'error',
        {
          allow: ['_id', '_tag', '_status', '__filename', '__dirname'],
        },
      ],
      'typescript/ban-ts-comment': [
        'error',
        {
          'ts-expect-error': 'allow-with-description',
        },
      ],
      'typescript/consistent-type-assertions': [
        'error',
        {
          assertionStyle: 'never',
        },
      ],
      'typescript/no-empty-object-type': 'warn',
      'typescript/no-explicit-any': 'error',
      'typescript/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          args: 'after-used',
          ignoreRestSiblings: false,
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^(_|ignore)',
        },
      ],
      'typescript/no-non-null-assertion': 'error',
      'typescript/no-unsafe-type-assertion': 'error',
      'typescript/no-unnecessary-type-assertion': 'error',
      'typescript/no-unnecessary-type-conversion': 'warn',
      'typescript/no-unsafe-argument': 'error',
      'typescript/no-unsafe-assignment': 'error',
      'typescript/no-unsafe-call': 'error',
      'typescript/no-unsafe-member-access': 'error',
      'typescript/no-unsafe-return': 'error',
      'typescript/consistent-return': 'warn',
      'typescript/no-unnecessary-type-arguments': 'warn',
      'typescript/no-unnecessary-type-parameters': 'warn',
      'typescript/no-redundant-type-constituents': 'warn',
      'typescript/no-misused-promises': 'warn',
      'typescript/no-floating-promises': 'error',
      'react/no-deriving-state-in-effects': 'error',
      'react/invariant': 'error',
      'react/rule-suppression': 'error',
      'react/syntax': 'error',
      'react/todo': 'error',
      'react/unsupported-syntax': 'error',
    },
    overrides: [
      {
        files: [
          '**/env.ts',
          '**/scripts/**',
          '**/vitest.setup.ts',
          '**/playwright.config.ts',
          '**/next.config.ts',
        ],
        rules: {
          'node/no-process-env': 'off',
        },
      },
    ],
  },
})

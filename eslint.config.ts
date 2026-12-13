import js from '@eslint/js'
import json from '@eslint/json'
import markdown from '@eslint/markdown'
import { vueTsConfigs, withVueTs } from '@vue/eslint-config-typescript'
import { defineConfig, globalIgnores } from 'eslint/config'
import prettier from 'eslint-config-prettier/flat'
import preferArrowFunctions from 'eslint-plugin-prefer-arrow-functions'
import pluginPromise from 'eslint-plugin-promise'
import simpleImportSort from 'eslint-plugin-simple-import-sort'
import unicorn from 'eslint-plugin-unicorn'
import pluginVue from 'eslint-plugin-vue'

const CODE_FILES = ['**/*.{js,mjs,cjs,ts,mts,cts,vue}']

const toCodeFiles = <T extends object>(configs: T | T[]): T[] =>
  (Array.isArray(configs) ? configs : [configs]).map((config) => ({
    files: CODE_FILES,
    ...config
  }))

const codeConfigs = await withVueTs(
  { ...js.configs.recommended, files: CODE_FILES },
  toCodeFiles(pluginVue.configs['flat/recommended']),
  {
    files: ['**/*.vue'],
    rules: {
      'vue/block-lang': ['error', { script: { lang: 'ts' } }],
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/component-name-in-template-casing': ['error', 'PascalCase'],
      'vue/define-emits-declaration': ['error', 'type-based'],
      'vue/define-props-declaration': ['error', 'type-based'],
      'vue/no-unused-refs': 'error',
      'vue/require-typed-ref': 'error'
    }
  },
  toCodeFiles(vueTsConfigs.recommendedTypeChecked),
  { ...pluginPromise.configs['flat/recommended'], files: CODE_FILES },
  { ...preferArrowFunctions.configs.all, files: CODE_FILES },
  {
    ...unicorn.configs.recommended,
    files: CODE_FILES,
    rules: {
      ...unicorn.configs.recommended.rules,
      'unicorn/consistent-boolean-name': 'off',
      'unicorn/logical-assignment-operators': 'off',
      'unicorn/no-null': 'off',
      // Iterator helpers are only Baseline newly available (2025)
      'unicorn/prefer-iterator-to-array': 'off',
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
      'unicorn/name-replacements': [
        'error',
        {
          replacements: {
            env: false,
            params: false,
            props: false,
            ref: false,
            utils: false
          }
        }
      ]
    }
  },
  {
    // A page's name comes from its URL, which is often one word (index, entradas)
    files: ['src/pages/**/*.vue'],
    rules: {
      'vue/multi-word-component-names': 'off'
    }
  },
  {
    // Options store, rewritten as a setup store in #10
    files: ['src/stores/app.ts'],
    rules: {
      'unicorn/no-this-outside-of-class': 'off'
    }
  },
  {
    // Renamed to multi-word names in #10
    files: [
      'src/components/alert.vue',
      'src/components/dialog.vue',
      'src/components/layout.vue',
      'src/components/loader.vue',
      'src/components/period.vue'
    ],
    rules: {
      'vue/multi-word-component-names': 'off'
    }
  },
  {
    files: CODE_FILES,
    plugins: { 'simple-import-sort': simpleImportSort },
    rules: {
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error'
    }
  },
  {
    files: ['src/**/*.ts'],
    ignores: [
      '**/*.test.ts',
      'src/tests/**',
      'src/composables/**',
      'src/stores/**'
    ],
    rules: {
      '@typescript-eslint/explicit-function-return-type': 'error'
    }
  },
  prettier
)

export default [
  globalIgnores([
    'dist/**',
    'coverage/**',
    'test-results/**',
    '.vercel/**',
    '.claude/**',
    'src/typed-router.d.ts',
    'src/components.d.ts',
    'src/auto-imports.d.ts',
    '.eslintrc-auto-import.json'
  ]),
  ...codeConfigs,
  {
    // Outside every tsconfig: it can't type-check, since eslint-plugin-promise ships no types
    files: ['eslint.config.ts'],
    ...vueTsConfigs.disableTypeChecked[0]
  },
  ...defineConfig(
    {
      files: ['**/*.json'],
      plugins: { json },
      language: 'json/json',
      rules: json.configs.recommended.rules
    },
    {
      files: ['tsconfig*.json', '.vscode/*.json'],
      language: 'json/jsonc'
    },
    {
      files: ['**/*.md'],
      plugins: { markdown },
      language: 'markdown/gfm',
      languageOptions: { frontmatter: 'yaml' },
      rules: {
        ...markdown.configs.recommended[0].rules,
        // These rules crash ESLint on GFM text nodes without a position (e.g. `[text][https://...]`)
        // instead of reporting: https://github.com/eslint/markdown/issues/619
        'markdown/no-invalid-label-refs': 'off',
        'markdown/no-missing-label-refs': 'off',
        'markdown/no-reference-like-urls': 'off',
        'markdown/no-space-in-emphasis': 'off'
      }
    }
  )
]

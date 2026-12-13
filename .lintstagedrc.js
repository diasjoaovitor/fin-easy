export default {
  '*.{js,mjs,ts,mts,vue,json,md}': [
    'eslint --fix --max-warnings 0 --no-warn-ignored',
    'prettier --write'
  ],
  '*.{js,mjs,ts,mts,vue}': 'vitest related --run --project unit',
  '*': [
    'prettier --write --ignore-unknown',
    'cspell --no-progress --no-must-find-files'
  ]
}

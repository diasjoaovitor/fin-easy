export default {
  '*.{js,mjs,ts,mts,vue,json,md}': [
    'eslint --fix --max-warnings 0 --no-warn-ignored',
    'prettier --write'
  ],
  '*': [
    'prettier --write --ignore-unknown',
    'cspell --no-progress --no-must-find-files'
  ]
}

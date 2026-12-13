export default {
  '*.{js,ts,vue}': ['eslint --fix --max-warnings 0', 'prettier --write'],
  '*': [
    'prettier --write --ignore-unknown',
    'cspell --no-progress --no-must-find-files'
  ]
}

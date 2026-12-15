// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', '.expo/*', 'src/content/*.json'],
  },
  {
    // 화면은 디자인 시스템만 조합한다: 글자는 반드시 @/design 의 Text로
    files: ['src/app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-native',
              importNames: ['Text', 'Button', 'TextInput'],
              message: "화면에서는 '@/design'의 Text / Button / TextField를 쓰세요.",
            },
          ],
        },
      ],
    },
  },
]);

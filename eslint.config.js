import pluginVue from 'eslint-plugin-vue';
import configPrettier from '@vue/eslint-config-prettier';

export default [
  {
    ignores: [
      'dist/',
      'node_modules/',
      'public/*.html',
      'public/*.js',
      'public/*.css',
      'scripts/',
      'app.html',
      'vite.config.js',
    ],
  },
  ...pluginVue.configs['flat/recommended'],
  configPrettier,
];

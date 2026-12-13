import js from '@eslint/js';
import prettierConfig from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  {
    // react-three-fiber mutates three.js objects inside useFrame by design;
    // the React Compiler immutability rule doesn't model that render loop.
    files: ['src/components/rpg/castle3d/**', 'src/components/rpg/tech-sphere/**'],
    rules: { 'react-hooks/immutability': 'off' },
  },
  prettierConfig,
);

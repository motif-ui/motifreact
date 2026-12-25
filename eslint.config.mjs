import js from "@eslint/js";
import typescript from "typescript-eslint";
import eslintPluginPrettierRecommended from "eslint-plugin-prettier/recommended";
import reactHooks from "eslint-plugin-react-hooks";
import react from "eslint-plugin-react";
import compat from "eslint-plugin-compat";
import globals from "globals";

export default [
  js.configs.recommended,
  ...typescript.configs.recommendedTypeChecked,
  compat.configs["flat/recommended"],
  {
    files: ["**/*.js", "**/*.jsx", "**/*.mjs", "**/*.cjs"],
    ...typescript.configs.disableTypeChecked,
  },
  {
    files: ["**/*.cjs"],
    languageOptions: {
      globals: globals.commonjs,
    },
  },
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    plugins: {
      react,
      "react-hooks": reactHooks,
    },
    rules: {
      // Eslint rules
      "no-warning-comments": "warn",
      // Typescript rules
      "@typescript-eslint/no-unused-expressions": [
        "error",
        {
          allowShortCircuit: true,
          allowTernary: true,
        },
      ],
      // React rules
      ...react.configs.recommended.rules,
      "react/no-unescaped-entities": "error",
      "react/display-name": "off",
      "react/prop-types": "off",
      "react/react-in-jsx-scope": "off",
      "react/jsx-boolean-value": "error",
      "react/self-closing-comp": "error",
      "react/jsx-curly-brace-presence": "error",
      // React Hooks rules
      ...reactHooks.configs.recommended.rules,
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
      "react-hooks/immutability": "off",
      "react-hooks/exhaustive-deps": [
        "warn",
        {
          additionalHooks: "(useDeepCompareEffect|useDeepCompareCallback|useDeepCompareMemo)",
        },
      ],
      // Prettier rules
      "prettier/prettier": [
        "error",
        {
          endOfLine: "auto",
        },
      ],
      "prefer-destructuring": [
        "error",
        {
          array: false,
          object: true,
        },
      ],
    },
    settings: {
      react: {
        version: "detect",
      },
    },
  },
  {
    ignores: [
      "node_modules",
      "dist",
      "storybook-static",
      ".next",
      ".idea",
      ".vscode",
      ".git",
      ".gitlab",
      ".husky",
      ".swc",
      "coverage",
      "test-results",
      "playwright-report",
    ],
  },
  {
    // "@motif-ui/react" is aliased to src/lib only so blocks can import it like an external consumer would.
    // Anywhere else, it would make the library import itself (circular in the published bundle).
    files: ["**/*.{js,jsx,mjs,cjs,ts,tsx}"],
    ignores: ["src/blocks/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@motif-ui/react",
              message: '"@motif-ui/react" can only be imported under src/blocks. Use internal paths (e.g. "@/components/...") instead.',
            },
          ],
          patterns: [
            {
              group: ["@motif-ui/react/*"],
              message: '"@motif-ui/react/*" can only be imported under src/blocks. Use internal paths (e.g. "@/types/...") instead.',
            },
          ],
        },
      ],
    },
  },
  {
    // Blocks must consume the library exactly like an external consumer would, so internal library paths are not allowed here.
    // TODO: With the monorepo introduction, this rule should be deleted to not increase complexity of the codebase.
    files: ["src/blocks/**/*.{js,jsx,mjs,cjs,ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^(@/|@styles(/|$)|src/lib(/|$)|(\\.\\./)+(src/)?lib(/|$))",
              message: 'Blocks should import library code only via "@motif-ui/react" (or "@motif-ui/react/types").',
            },
          ],
        },
      ],
    },
  },
  {
    // Configuration specific to TypeScript files
    files: ["**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-unnecessary-condition": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='className'] > JSXExpressionContainer > CallExpression[callee.name=/^sanitizeModule/]",
          message: "Set the class names to a const above the JSX and pass that const to className.",
        },
      ],
    },
    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  eslintPluginPrettierRecommended, // Should be placed last. It applies prettier plugin and its recommended rules.
];

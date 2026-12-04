import globals from "globals";
import js from "@eslint/js";
import jsxA11yPlugin from "eslint-plugin-jsx-a11y";
import typescriptESLintPlugin from "@typescript-eslint/eslint-plugin";
import nextPlugin from "@next/eslint-plugin-next";
import parser from "@typescript-eslint/parser";

/** @type {import('eslint').Linter.Config} */
const config = [
  js.configs.recommended,
  {
    files: ["**/*.{js,mjs,cjs,ts,jsx,tsx}"],
    plugins: {
      "jsx-a11y": jsxA11yPlugin,
      "@typescript-eslint": typescriptESLintPlugin,
      "@next/next": nextPlugin,
    },
    ignores: ["**/__turbopack*", "**/.next/*", "**/node_modules/*"],
    languageOptions: {
      parser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        globals: {
          ...globals.browser,
          ...globals.node,
        },
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    rules: {
      ...jsxA11yPlugin.configs.recommended.rules,
      ...nextPlugin.configs.recommended.rules,
      "no-undef": "off",
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "@next/next/no-img-element": "off",
    },
  },
];

export default config;

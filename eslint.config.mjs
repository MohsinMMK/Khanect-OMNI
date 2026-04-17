import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactPlugin from "eslint-plugin-react";

export default [
  {
    ignores: ["**/dist", "**/node_modules", "**/*.gen.ts", "**/.vinxi", "**/build", "**/.expo"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    name: "khanect/base",
    files: ["**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"],
    languageOptions: {
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
      },
    },
    rules: {
      "no-console": "off",
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
];

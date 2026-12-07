import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import dsPlugin from "./scripts/eslint-ds-plugin.mjs";

export default tseslint.config(
  {
    ignores: ["dist"],
  },

  js.configs.recommended,

  ...tseslint.configs.recommended,

  {
    files: ["**/*.{ts,tsx}"],

    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },

    rules: {
      ...reactHooks.configs.flat.recommended.rules,

      "react-refresh/only-export-components": [
        "warn",
        {
          allowConstantExport: true,
        },
      ],
    },
  },

  {
    // DS-08 Design System enforcement — only deterministic, currently-clean
    // rules run here as errors. Everything else is ratcheted by
    // `npm run ds:check` (scripts/design-system-audit.cjs).
    files: ["src/**/*.{ts,tsx}"],

    plugins: {
      ds: dsPlugin,
    },

    rules: {
      "ds/no-physical-direction": "error",
      "ds/no-raw-box-shadow": "error",
    },
  },
);
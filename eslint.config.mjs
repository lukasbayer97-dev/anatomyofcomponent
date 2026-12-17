import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    files: ["src/**/*.{ts,tsx}"],
    // Copy may talk about hex values in prose; components may not use them.
    ignores: ["src/content/**"],
    rules: {
      // Components take colors from tokens only. Hex literals belong in tokens/*.json.
      // The one deliberate exception is the "hard-coded" exhibit in Chapter 3, which disables this rule locally.
      "no-restricted-syntax": [
        "error",
        {
          selector: "Literal[value=/#[0-9a-fA-F]{6}\\b/]",
          message: "Hard-coded color. Use a design token (tokens/*.json) instead.",
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "src/tokens/generated/**", "scripts/**"]),
]);

export default eslintConfig;

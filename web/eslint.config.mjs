import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // useQuery on its own can break hydration, see lib/useApiQuery.ts.
    files: ["**/*.ts", "**/*.tsx"],
    ignores: ["lib/useApiQuery.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@tanstack/react-query",
              importNames: ["useQuery"],
              message: "Use useApiQuery from @/lib/useApiQuery, it is safe during hydration.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Design drafts from the taste skill, not app code.
    ".taste-skill/**",
    "test-results/**",
    "playwright-report/**",
  ]),
]);

export default eslintConfig;

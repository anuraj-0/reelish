import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Architecture dependency rules (docs/architecture.md §4, decision 0004).
// In flat config a later block's options replace an earlier block's for the same rule,
// so each block below repeats the provider-SDK ban.
const providerSdks = {
  regex: "^(ai|@ai-sdk/[^/]+|@openrouter/[^/]+)(/.*)?$",
  message: "Provider SDKs belong in the model gateway (lib/llm, later lib/ai/gateway) only.",
};
const gateway = {
  regex: "^@/lib/(llm|ai/gateway)(/.*)?$",
  message: "UI and route handlers call use cases, never the model gateway directly.",
};
const domainForbidden = {
  regex: "^(react|react-dom|next)(/.*)?$|^@/(components|hooks|app)(/.*)?$|^@/lib/(llm|ai|db|jobs|pipeline|sources)(/.*)?$",
  message:
    "Domain modules stay pure: no frameworks, UI, AI, database, jobs or provider adapters.",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["lib/**/*.{ts,tsx}", "worker/**/*.ts", "proxy.ts"],
    rules: { "import/no-cycle": "error" },
  },
  {
    files: ["**/*.{ts,tsx,js,mjs}"],
    ignores: ["lib/llm/**", "lib/ai/gateway/**"],
    rules: { "no-restricted-imports": ["error", { patterns: [providerSdks] }] },
  },
  {
    files: ["app/**/*.{ts,tsx}", "components/**/*.{ts,tsx}", "hooks/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": ["error", { patterns: [providerSdks, gateway] }] },
  },
  {
    // Domain modules. Add each new module's domain folder here as it lands (migration plan).
    files: ["lib/recipe/**/*.ts"],
    rules: { "no-restricted-imports": ["error", { patterns: [providerSdks, domainForbidden] }] },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Release bundles built by scripts/package-release.sh (git-ignored build output).
    "release/**",
  ]),
]);

export default eslintConfig;

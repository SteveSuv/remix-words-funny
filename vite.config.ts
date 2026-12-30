import { defineConfig } from "vite-plus";

export default defineConfig({
  staged: {
    "*": "vp check --fix --no-error-on-unmatched-pattern",
  },
  fmt: {
    ignorePatterns: ["**/node_modules/**", "dist/**", "pnpm-lock.yaml"],
    sortImports: true,
    sortPackageJson: true,
    sortTailwindcss: {
      stylesheet: "./apps/web/src/global.css",
      functions: ["cn"],
    },
  },
  lint: {
    plugins: ["typescript", "unicorn", "oxc", "import"],
    ignorePatterns: ["**/node_modules/**", "dist/**"],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    overrides: [
      {
        files: ["apps/web/**"],
        plugins: ["react"],
      },
      {
        files: ["apps/server/**"],
        env: {
          node: true,
        },
      },
    ],
  },
});

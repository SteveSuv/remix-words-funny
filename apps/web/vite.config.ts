import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";

export default defineConfig({
  server: {
    port: 3001,
    strictPort: true,
    proxy: {
      "/rpc": {
        target: "http://127.0.0.1:3002",
        changeOrigin: true,
      },
    },
  },
  resolve: { tsconfigPaths: true },
  plugins: [react(), babel({ presets: [reactCompilerPreset()] }), tailwindcss()],
  build: {
    outDir: "../../dist/public",
    emptyOutDir: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "ui",
              tags: ["$initial"],
              test: /node_modules\/(?:@heroui\/|react-aria(?:-components)?\/|react-stately\/|@react-aria\/|@react-stately\/|@react-types\/|@internationalized\/|tailwind-variants\/)/,
            },
          ],
        },
      },
    },
  },
});

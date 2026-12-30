import { defineConfig } from "vite-plus";

export default defineConfig({
  pack: {
    entry: ["src/index.ts"],
    outDir: "../../dist",
    clean: false,
    dts: false,
    minify: true,
    platform: "node",
    format: ["esm"],
    deps: {
      alwaysBundle: [/.*/],
      onlyBundle: false,
    },
  },
});

import { copyFile } from "node:fs/promises";
import { defineConfig } from "tsup";

export default defineConfig({
  entry: { server: "src/server.ts", setup: "src/db/setup.ts" },
  format: "esm",
  target: "node22",
  outDir: "dist",
  clean: true,
  onSuccess: () => copyFile("src/db/schema.sql", "dist/schema.sql"),
});

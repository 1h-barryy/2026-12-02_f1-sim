import { defineConfig } from "vite";
export default defineConfig(({ command, isPreview }) => ({
  base: command === "build" || isPreview ? "/2026-12-02_f1-sim/" : "/",
}));

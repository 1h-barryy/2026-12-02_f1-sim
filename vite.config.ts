import { defineConfig } from "vite";
export default defineConfig(({ command }) => ({
  base: command === "build" ? "/2026-12-02_f1-sim/" : "/",
}));

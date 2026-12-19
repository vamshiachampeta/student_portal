import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  base:https:'https://vamshiachampeta.github.io/student_portal/',

  server: {
    port: 5173,
    open: true
  },

  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/testSetup.js",
    css: true
  }
});

import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/phone.spec.ts",
  use: {
    channel: "msedge",
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    baseURL: "http://127.0.0.1:5173",
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --strictPort",
    url: "http://127.0.0.1:5173",
  },
});

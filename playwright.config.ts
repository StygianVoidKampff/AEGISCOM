import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  use: { baseURL: "http://127.0.0.1:4189/AEGISCOM/" },
  webServer: {
    command:
      "npm run preview -- --base=/AEGISCOM/ --port 4189 --strictPort --host 127.0.0.1",
    url: "http://127.0.0.1:4189/AEGISCOM/",
  },
});

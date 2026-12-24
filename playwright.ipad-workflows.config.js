import { defineConfig, devices } from "@playwright/test";
import { STUDENT_DEVICE_PROFILES } from "./src/policy/studentDeviceMatrix.js";

const port = Number(process.env.LP_IPAD_WORKFLOWS_PORT || 4198);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "tests/release",
  testMatch: ["ipad-webkit-workflows.spec.js", "quest-ipad-camera.spec.js", "guided-reading-follow-along.spec.js", "guided-reading-page-renditions.spec.js", "guided-reading-sounds.spec.js", "adventure-replay-evidence.spec.js", "pop-word-capitals.spec.js", "report-download-names.spec.js", "story-clue-retry.spec.js", "teacher-dialog-focus.spec.js"],
  timeout: 120_000,
  expect: { timeout: 12_000 },
  workers: 1,
  outputDir: ".artifacts/ipad-workflows/browser",
  reporter: [["list"], ["json", { outputFile: ".artifacts/ipad-workflows/results.json" }]],
  use: {
    baseURL,
    headless: true,
    screenshot: "only-on-failure",
    trace: "retain-on-failure"
  },
  projects: STUDENT_DEVICE_PROFILES.filter(profile => profile.family === "tablet")
    .map(({ id, orientation, width, height }) => ({
      name: `webkit-${id}`,
      use: {
        ...devices[orientation === "landscape" ? "iPad (gen 7) landscape" : "iPad (gen 7)"],
        browserName: "webkit",
        viewport: { width, height }
      }
    })),
  webServer: {
    command: `npm run dev -- --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 60_000
  }
});

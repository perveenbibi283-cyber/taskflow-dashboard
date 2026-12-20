import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.taskflow.dashboard",
  appName: "TaskFlow",
  webDir: "dist/client",
  server: {
    androidScheme: "https",
  },
};

export default config;

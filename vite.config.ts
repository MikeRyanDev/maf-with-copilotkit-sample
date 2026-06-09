import path from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const serverPort = Number(env.SERVER_PORT ?? 3001);
  const threadsEnabled =
    env.VITE_COPILOTKIT_THREADS_ENABLED ??
    (env.COPILOTKIT_LICENSE_TOKEN ? "true" : "false");

  return {
    plugins: [react()],
    define: {
      "import.meta.env.VITE_COPILOTKIT_THREADS_ENABLED":
        JSON.stringify(threadsEnabled),
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      port: Number(env.VITE_PORT ?? 3000),
      proxy: {
        "/api": {
          target: `http://localhost:${serverPort}`,
          changeOrigin: true,
        },
      },
    },
  };
});

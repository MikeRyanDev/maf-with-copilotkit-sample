import "dotenv/config";

import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { HttpAgent } from "@ag-ui/client";
import {
  CopilotKitIntelligence,
  CopilotRuntime,
  InMemoryAgentRunner,
  createCopilotEndpoint,
} from "@copilotkit/runtime/v2";
import { Hono } from "hono";

const defaultPort = process.env.npm_lifecycle_event === "dev:server" ? 3001 : 3000;
const port = Number(process.env.PORT ?? process.env.SERVER_PORT ?? defaultPort);
const hostname = process.env.HOSTNAME ?? "0.0.0.0";
const staticRoot = process.env.STATIC_ROOT ?? "./dist";

const runtime = new CopilotRuntime({
  agents: {
    default: new HttpAgent({
      url: process.env.AGENT_URL || "http://localhost:8000/",
    }),
  },
  ...(process.env.COPILOTKIT_LICENSE_TOKEN
    ? {
        intelligence: new CopilotKitIntelligence({
          apiKey: process.env.INTELLIGENCE_API_KEY ?? "",
          apiUrl: process.env.INTELLIGENCE_API_URL ?? "http://localhost:4201",
          wsUrl:
            process.env.INTELLIGENCE_GATEWAY_WS_URL ?? "ws://localhost:4401",
        }),
        identifyUser: () => ({ id: "demo-user", name: "Demo User" }),
        licenseToken: process.env.COPILOTKIT_LICENSE_TOKEN,
      }
    : { runner: new InMemoryAgentRunner() }),
});

const app = new Hono();
const copilotEndpoint = createCopilotEndpoint({
  runtime,
  basePath: "/api/copilotkit",
});

app.get("/healthz", (c) => c.json({ ok: true }));
app.route("/", copilotEndpoint);

if (
  process.env.NODE_ENV === "production" ||
  process.env.SERVE_STATIC === "true" ||
  process.env.npm_lifecycle_event === "start"
) {
  app.use("*", serveStatic({ root: staticRoot }));
  app.get("*", serveStatic({ path: `${staticRoot}/index.html` }));
}

serve(
  {
    fetch: app.fetch,
    hostname,
    port,
  },
  (info) => {
    console.log(`Hono server listening on http://${info.address}:${info.port}`);
  },
);

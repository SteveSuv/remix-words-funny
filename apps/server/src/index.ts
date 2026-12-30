import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { RequestHeadersHandlerPlugin, ResponseHeadersHandlerPlugin } from "@orpc/server/plugins";
import { RPC_URL } from "@packages/shared";
import { Hono } from "hono";

import { getUserIdFromHeaders } from "./common/auth";
import { IS_PROD } from "./common/env";
import type { ServerContext } from "./common/orpc";
import { router } from "./router";

const currentDir = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(currentDir, "public");
const indexHtmlPath = join(publicDir, "index.html");

const orpcHandler = new RPCHandler<ServerContext>(router, {
  plugins: [new RequestHeadersHandlerPlugin(), new ResponseHeadersHandlerPlugin()],
  interceptors: [
    onError((error) => {
      console.error(error);
    }),
  ],
});

const app = new Hono();

app.all(`${RPC_URL}/*`, async (c, next) => {
  const userId = getUserIdFromHeaders(c.req.raw.headers);
  const { matched, response } = await orpcHandler.handle(c.req.raw, {
    prefix: RPC_URL,
    context: { userId },
  });

  if (matched) return response;
  return next();
});

if (existsSync(indexHtmlPath)) {
  app.use(
    "/*",
    serveStatic({
      root: publicDir,
      onFound: (filePath, c) => {
        if (filePath.includes("/assets/")) {
          c.header("Cache-Control", "public, max-age=31536000, immutable");
        } else if (filePath.endsWith(".html")) {
          c.header("Cache-Control", "no-cache");
        } else {
          c.header("Cache-Control", "public, max-age=3600");
        }
      },
    }),
  );

  // SPA fallback
  app.get(
    "*",
    serveStatic({
      path: indexHtmlPath,
      onFound: (_filePath, c) => {
        c.header("Cache-Control", "no-cache");
      },
    }),
  );
}

const port = Number(process.env.PORT ?? (IS_PROD ? 3001 : 3002));

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`Server listening on http://localhost:${info.port}`);
});

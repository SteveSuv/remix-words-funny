import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { onError, ORPCError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { RequestHeadersHandlerPlugin, ResponseHeadersHandlerPlugin } from "@orpc/server/plugins";
import { RPC_URL } from "@packages/shared";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { compress } from "hono/compress";
import { etag } from "hono/etag";
import { HTTPException } from "hono/http-exception";
import { logger } from "hono/logger";
import { requestId, type RequestIdVariables } from "hono/request-id";
import { secureHeaders } from "hono/secure-headers";
import { timeout } from "hono/timeout";

import { getUserIdFromHeaders } from "./common/auth";
import { IS_PROD } from "./common/env";
import type { ServerContext } from "./common/orpc";
import { closeDb } from "./db";
import { router } from "./router";

for (const key of ["DATABASE_URL", "JWT_SECRET", "CRYPTO_SECRET"] as const) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const currentDir = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(currentDir, "public");
const indexHtmlPath = join(publicDir, "index.html");

const orpcHandler = new RPCHandler<ServerContext>(router, {
  plugins: [new RequestHeadersHandlerPlugin(), new ResponseHeadersHandlerPlugin()],
  interceptors: [
    onError((error, { context }) => {
      if (!(error instanceof ORPCError) || error.code === "INTERNAL_SERVER_ERROR") {
        console.error(`[${context.requestId ?? "-"}]`, error);
      }
    }),
  ],
});

const app = new Hono<{ Variables: RequestIdVariables }>();

app.use("*", requestId());
app.use(
  "*",
  secureHeaders({
    crossOriginOpenerPolicy: false,
    crossOriginResourcePolicy: false,
    referrerPolicy: "strict-origin-when-cross-origin",
  }),
);
app.use("*", compress());

if (!IS_PROD) {
  app.use(`${RPC_URL}/*`, logger());
}

app.onError((error, c) => {
  if (error instanceof HTTPException) {
    return error.getResponse();
  }
  console.error(`[${c.get("requestId")}]`, error);
  return c.text("Internal Server Error", 500);
});

app.use(
  `${RPC_URL}/*`,
  timeout(15_000, new HTTPException(504, { message: "请求超时，请稍后重试" })),
  bodyLimit({
    maxSize: 256 * 1024,
    onError: (c) => c.json({ message: "请求内容过大" }, 413),
  }),
);

app.all(`${RPC_URL}/*`, async (c, next) => {
  const userId = getUserIdFromHeaders(c.req.raw.headers);
  const { matched, response } = await orpcHandler.handle(c.req.raw, {
    prefix: RPC_URL,
    context: { userId, requestId: c.get("requestId") },
  });

  if (matched) return c.newResponse(response.body, response);
  return next();
});

if (existsSync(indexHtmlPath)) {
  app.use("/*", etag({ weak: true }));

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

const server = serve({ fetch: app.fetch, port }, (info) => {
  console.log(`Server listening on http://localhost:${info.port}`);
});

let isShuttingDown = false;
function shutdown(signal: string) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`Received ${signal}, shutting down...`);
  server.close(() => {
    void closeDb().finally(() => {
      process.exit(0);
    });
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

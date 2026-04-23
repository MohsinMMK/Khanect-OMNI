/**
 * Production server entry for TanStack Start.
 *
 * The build output (dist/server/server.js) exports a web-standard
 * Request/Response handler. This wrapper creates a Node.js HTTP server
 * from that handler and binds to the configured PORT.
 */

import { createServer } from "node:http";
import handler from "./apps/web-vite/dist/server/server.js";

const PORT = process.env.PORT || 3000;

const server = createServer(async (req, res) => {
  // Health and readiness probes (required by K8s)
  const url = req.url || "/";
  if (url === "/api/health" || url === "/api/ready") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }

  // Convert Node.js req to web-standard Request
  const requestUrl = new URL(url, `http://${req.headers.host}`);
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value !== undefined) {
      if (Array.isArray(value)) {
        for (const v of value) headers.append(key, v);
      } else {
        headers.set(key, value);
      }
    }
  }

  const body =
    req.method !== "GET" && req.method !== "HEAD"
      ? new ReadableStream({
          start(controller) {
            req.on("data", (chunk) => controller.enqueue(chunk));
            req.on("end", () => controller.close());
            req.on("error", (err) => controller.error(err));
          },
        })
      : undefined;

  const request = new Request(requestUrl, {
    method: req.method,
    headers,
    body,
    duplex: body ? "half" : undefined,
  });

  try {
    const response = await handler.fetch(request);

    res.statusCode = response.status;
    res.statusMessage = response.statusText;

    for (const [key, value] of response.headers.entries()) {
      res.setHeader(key, value);
    }

    if (response.body) {
      const reader = response.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(value);
      }
    }
    res.end();
  } catch (err) {
    console.error("Server error:", err);
    res.statusCode = 500;
    res.end("Internal Server Error");
  }
});

server.listen(PORT, () => {
  console.log(`TanStack Start server listening on port ${PORT}`);
});

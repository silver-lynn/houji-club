import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";

const distDir = resolve("dist");
const serverDir = resolve(distDir, "server");
const assetsDir = resolve(distDir, "assets");

await Promise.all([
  rm(resolve(assetsDir, "day-jungle-paper-v2.png"), { force: true }),
  rm(resolve(assetsDir, "day-module-monkeys-v2.png"), { force: true }),
  rm(resolve(assetsDir, "handpainted-banana-v1.png"), { force: true }),
  rm(resolve(distDir, "fonts"), { recursive: true, force: true }),
]);

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

async function collectAssets() {
  const assets = {};
  const entries = await readdir(assetsDir, { withFileTypes: true });

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const filePath = join(assetsDir, entry.name);
    const ext = extname(entry.name).toLowerCase();
    const mime = mimeTypes[ext] ?? "application/octet-stream";
    const buffer = await readFile(filePath);
    assets[`/assets/${entry.name}`] = {
      body: buffer.toString("base64"),
      encoding: "base64",
      mime,
    };
  }

  try {
    const swingPreview = await readFile(resolve(distDir, "swing-preview.html"), "utf8");
    assets["/swing-preview.html"] = {
      body: swingPreview,
      encoding: "text",
      mime: "text/html; charset=utf-8",
    };
  } catch {
    // Optional preview page.
  }

  return assets;
}

const indexHtml = await readFile(resolve(distDir, "index.html"), "utf8");
const assets = await collectAssets();

const worker = `const INDEX_HTML = ${JSON.stringify(indexHtml)};
const ASSETS = ${JSON.stringify(assets)};

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin"
};

function withSecurityHeaders(response, extra = {}) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) headers.set(key, value);
  for (const [key, value] of Object.entries(extra)) headers.set(key, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function bytesFromBase64(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function assetResponse(asset, method) {
  const body = method === "HEAD"
    ? null
    : asset.encoding === "base64"
      ? bytesFromBase64(asset.body)
      : asset.body;
  return withSecurityHeaders(new Response(body, {
    headers: {
      "Content-Type": asset.mime,
      "Cache-Control": "public, max-age=31536000, immutable"
    }
  }));
}

function indexResponse(method) {
  return withSecurityHeaders(new Response(method === "HEAD" ? null : INDEX_HTML, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-cache"
    }
  }));
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const method = request.method.toUpperCase();
    if (method !== "GET" && method !== "HEAD") {
      return withSecurityHeaders(new Response("Method Not Allowed", { status: 405 }));
    }

    const asset = ASSETS[url.pathname];
    if (asset) return assetResponse(asset, method);

    const acceptsHtml = request.headers.get("accept")?.includes("text/html");
    const looksLikePage = !url.pathname.split("/").pop()?.includes(".");
    if (url.pathname === "/" || acceptsHtml || looksLikePage) {
      return indexResponse(method);
    }

    return withSecurityHeaders(new Response("Not found", { status: 404 }));
  }
};
`;

await mkdir(serverDir, { recursive: true });
await writeFile(resolve(serverDir, "index.js"), worker);

await Promise.all([
  rm(assetsDir, { recursive: true, force: true }),
  rm(resolve(distDir, "swing-preview.html"), { force: true }),
]);

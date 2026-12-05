import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("./docs/", import.meta.url)).replace(/[\\/]$/, "");
const port = Number(process.argv[2] ?? 8765);
const prefix = process.argv[3] ?? "/";
if (!/^\/(?:[A-Za-z0-9_-]+\/)*$/.test(prefix)) throw new Error("Invalid URL prefix");

const types = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".mp4": "video/mp4",
  ".svg": "image/svg+xml",
  ".md": "text/plain; charset=utf-8",
  ".py": "text/plain; charset=utf-8",
  ".gp": "text/plain; charset=utf-8",
  ".tex": "text/plain; charset=utf-8",
  ".log": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".webm": "video/webm",
  ".vtt": "text/vtt; charset=utf-8",
  ".jpg": "image/jpeg"
};

const server = createServer(async (req, res) => {
  try {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    let url = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
    if (!url.startsWith(prefix)) throw new Error("Outside preview");
    url = url.slice(prefix.length);
    if (url === "" || url.endsWith("/")) url += "index.html";
    const file = resolve(root, url);
    if (!file.startsWith(root + sep)) throw new Error("Outside preview");
    const info = await stat(file);
    if (!info.isFile()) throw new Error("Expected a file");
    const contentType = types[extname(file)] ?? "application/octet-stream";
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
    let start = 0;
    let end = info.size - 1;
    const headers = { "Content-Type": contentType, "Cache-Control": "no-store", "Accept-Ranges": "bytes" };
    if (range) {
      start = Number(range[1]);
      end = range[2] ? Math.min(end, Number(range[2])) : end;
      if (start > end) {
        res.writeHead(416, { "Content-Range": `bytes */${info.size}` }).end();
        return;
      }
      headers["Content-Range"] = `bytes ${start}-${end}/${info.size}`;
    }
    res.writeHead(range ? 206 : 200, { ...headers, "Content-Length": end - start + 1 });
    if (req.method === "HEAD" || !info.size) res.end();
    else createReadStream(file, { start, end }).pipe(res);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("404");
  }
});

server.listen(port, "127.0.0.1", () => console.log(`http://127.0.0.1:${server.address().port}${prefix}`));

import { revealAt as midnight } from "./config.js";
export function clock() {
  const now = Date.now();
  return { now, midnight, ready: now >= midnight };
}
const headers = {
  "cache-control": "private, no-store, max-age=0, must-revalidate",
  "x-robots-tag": "noindex, nofollow, noarchive",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "content-security-policy":
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; media-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
};
export function send(req, res, type, body) {
  const ok = ["GET", "HEAD"].includes(req.method);
  res.writeHead(ok ? 200 : 405, {
    ...headers,
    "content-type": type + "; charset=utf-8",
  });
  res.end(
    ok ? (req.method === "HEAD" ? undefined : body) : "Method not allowed",
  );
}

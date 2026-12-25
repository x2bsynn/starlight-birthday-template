import { readFileSync } from "node:fs";
export function serveMusic(path, res) {
  if (!/^\/music\/[a-z0-9_-]+\.mp3$/i.test(path)) return false;
  try {
    const bytes = readFileSync(new URL("../../public" + path, import.meta.url));
    res.writeHead(200, {
      "Content-Type": "audio/mpeg",
      "Cache-Control": "public, max-age=3600",
    });
    res.end(bytes);
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
    res.writeHead(404);
    res.end("Track not found");
  }
  return true;
}

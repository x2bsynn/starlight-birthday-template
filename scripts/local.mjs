import { createServer } from "node:http";
import page from "../api/page.js";
import time from "../api/time.js";
import { clock } from "../src/server/clock.js";
import { config } from "../src/server/config.js";
import { serveMusic } from "../src/server/music-assets.js";
const rehearse = process.argv.includes("--rehearse"),
  real = Date.now,
  midnight = clock().midnight;
const selected = process.argv.find((x) => x.startsWith("--event="))?.slice(8);
const event = config.events.find(
  (x) => x.effect === selected || x.date === selected,
);
if (selected && !event) throw Error("Unknown configured event: " + selected);
let offset = event
  ? Date.parse(event.date + "T00:00:00" + config.utcOffset) - real()
  : 0;
if (rehearse || event) Date.now = () => real() + offset;
createServer((req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  if (rehearse && path === "/" && req.method === "GET")
    offset = midnight - real() - 10000;
  if (serveMusic(path, res)) return;
  if (path === "/api/time") return time(req, res);
  if (path === "/" || path === "/api/page") return page(req, res);
  res.writeHead(404);
  res.end("Not found");
}).listen(Number(process.env.PORT || 3000), "127.0.0.1", () =>
  console.log(
    "Starlight: http://127.0.0.1:" + Number(process.env.PORT || 3000),
  ),
);

// LOCAL ONLY: this server is not a Vercel API or public asset.
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { clock, send } from "../src/server/clock.js";
import page, { renderScene } from "../api/page.js";
import time from "../api/time.js";
import { greetings, localDate } from "../src/server/greetings.js";
import { config } from "../src/server/config.js";
import { serveMusic } from "../src/server/music-assets.js";

const eventNames = Object.fromEntries(
  config.events.map((item) => [item.date, item.date]),
);
const escapeHTML = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const eventCards = Object.entries(eventNames)
  .map(([id, date]) => {
    const g = greetings[date];
    if (!g) return "";
    return `<section><div><h2>${escapeHTML(g.greeting)} · ${escapeHTML(g.name)}</h2><p>${date} · ${escapeHTML(g.effect.replaceAll("-", " "))}</p></div><div class="actions"><a href="/view?event=${id}">Preview now</a><a href="/view?event=${id}&amp;phase=start">Start in 10s</a><a href="/view?event=${id}&amp;phase=end">End in 10s</a></div></section>`;
  })
  .join("");
const menu = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Starlight · Local Preview</title><style>
*{box-sizing:border-box}body{margin:0;background:#0a0810;color:#f7edff;font:15px/1.5 system-ui,sans-serif}main{width:min(760px,100%);padding:36px 20px;margin:auto}h1{font-size:clamp(26px,6vw,42px);letter-spacing:-.04em;margin:0 0 5px}p{color:#bdb1cc;margin:0}section{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:14px 0;padding:17px 19px;background:#14101d;border:1px solid #3a2e48;border-radius:15px}h2{font-size:17px;margin:0 0 4px}.actions{display:flex;flex-wrap:wrap;gap:7px}a{text-decoration:none;color:#f4eaff;font-weight:650;background:#49315e;padding:9px 12px;border-radius:8px;font-size:13px;display:inline-block}a:hover,a:focus-visible{background:#69438a}a:first-child{background:#d8baf7;color:#241733}aside{margin-top:22px;padding-bottom:14px;color:#bdb1cc;font-size:13px}@media(max-width:480px){section{display:block}.actions{margin-top:12px}}
</style></head><body><main><h1>Local preview</h1><p>Choose an occasion or test the exact midnight transition. Nothing here changes the deployed website.</p><section><div><h2>Ordinary night</h2><p>Moving stars and shooting stars</p></div><div class="actions"><a href="/view?event=normal">Preview</a></div></section>${eventCards}<section><div><h2>Final 24 hours</h2><p>Watch the days fade out at the 24-hour boundary.</p></div><div class="actions"><a href="/view?event=final-day">Test in 10s</a></div></section><section><div><h2>Birthday reveal</h2><p>Watch the complete midnight reveal and letter.</p></div><div class="actions"><a href="/view?event=reveal">Test in 10s</a><a href="/view?event=birthday">Open scene now</a></div></section><aside>All previews use the configured UTC offset. The local preview server uses a single simulated clock; changing the selection affects other local preview tabs.</aside></main></body></html>`;
const toolbar =
  '<a href="/" style="position:fixed;z-index:2147483647;top:max(12px,env(safe-area-inset-top));left:max(12px,env(safe-area-inset-left));padding:8px 13px;display:inline-block;border:1px solid #ae85d080;background:#21162ee8;color:#f4eaff;font:600 13px system-ui,sans-serif;border-radius:999px;text-decoration:none;letter-spacing:0;pointer-events:auto">← Preview menu</a>';

export function previewInstant(event, phase = "now") {
  const birthday = clock().midnight;
  if (event === "normal") {
    let stamp = birthday - 3 * 86400000;
    while (greetings[localDate(stamp)]) stamp -= 86400000;
    return stamp;
  }
  if (event === "final-day") return birthday - 86400000 - 10000;
  if (event === "reveal") return birthday - 10000;
  if (event === "birthday") return birthday;
  const date =
    eventNames[event] ||
    config.events.find((item) => item.effect === event)?.date;
  if (!date || !greetings[date]) return null;
  const start = Date.parse(date + "T00:00:00" + config.utcOffset);
  if (phase === "now") return start;
  if (phase === "start") return start - 10000;
  if (phase === "end") return start + 86400000 - 10000;
  return null;
}
export function createPreviewServer() {
  const wallNow = Date.now;
  let offset = 0;
  const withClock = (fn) => {
    const original = Date.now;
    Date.now = () => wallNow() + offset;
    try {
      return fn();
    } finally {
      Date.now = original;
    }
  };
  return createServer((req, res) => {
    const u = new URL(req.url, "http://127.0.0.1");
    if (u.pathname === "/") {
      send(req, res, "text/html", menu);
      return;
    }
    if (u.pathname === "/view") {
      const stamp = previewInstant(
        u.searchParams.get("event"),
        u.searchParams.get("phase") || "now",
      );
      if (stamp === null) {
        res.writeHead(400);
        res.end("Unknown preview");
        return;
      }
      offset = stamp - wallNow();
      withClock(() => {
        const scene = clock().ready ? "birthday" : "countdown";
        const html = renderScene(scene);
        send(
          req,
          res,
          "text/html",
          html.replace(/<\/body>/i, toolbar + "</body>"),
        );
      });
      return;
    }
    if (serveMusic(u.pathname, res)) return;
    if (u.pathname === "/api/time") {
      withClock(() => time(req, res));
      return;
    }
    if (u.pathname === "/api/page") {
      withClock(() => page(req, res));
      return;
    }
    res.writeHead(404);
    res.end("Not found");
  });
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const port = Number(process.env.PREVIEW_PORT || 3000);
  createPreviewServer().listen(port, "127.0.0.1", function () {
    console.log("Preview menu: http://127.0.0.1:" + this.address().port + "/");
  });
}

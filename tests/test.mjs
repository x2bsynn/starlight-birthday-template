import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import page, { renderScene } from "../api/page.js";
import time from "../api/time.js";
import {
  config,
  revealAt,
  offsetMs,
  validateConfig,
  scriptJson,
  sceneConfig,
} from "../src/server/config.js";
import {
  greetingAt,
  greetings,
  nextLocalMidnight,
} from "../src/server/greetings.js";
import { createPreviewServer, previewInstant } from "../scripts/preview.mjs";

const saved = Date.now;
function call(fn, method = "GET") {
  const res = {
    writeHead(status, h) {
      assert.equal(status, method === "GET" || method === "HEAD" ? 200 : 405);
      assert.match(h["cache-control"], /no-store/);
    },
    end(b) {
      this.body = b?.toString();
    },
  };
  fn({ method, query: { preview: true, now: 9999999999999 } }, res);
  return res.body;
}
const waiting = renderScene("countdown"),
  scene = renderScene("birthday");
assert.equal(Object.keys(greetings).length, 4);
assert.equal(config.music.enabled, false);
assert.equal(config.card.person, "Friend");
assert(!readdirSync("public/music").some((f) => f.endsWith(".mp3")));
assert(!Object.hasOwn(sceneConfig("countdown"), "card"));
assert(!Object.hasOwn(sceneConfig("countdown"), "events"));
for (const key of ["message", "sender", "recipient", "watermarkName"])
  assert(!waiting.includes('"' + key + '":'));
assert(scene.includes(config.card.message.split("\n")[0]));
for (const ready of [false, true]) {
  try {
    Date.now = () => revealAt - (ready ? 0 : 1);
    assert.equal(JSON.parse(call(time)).ready, ready);
    assert.equal(call(page), ready ? scene : waiting);
    assert.equal(call(page, "HEAD"), undefined);
    assert.equal(call(page, "POST"), "Method not allowed");
  } finally {
    Date.now = saved;
  }
}
console.log(
  "Passed server-controlled release, no future letter disclosure, HTTP methods and no bundled audio.",
);

for (const event of config.events) {
  const start = Date.parse(event.date + "T00:00:00" + config.utcOffset),
    end = start + 86400000;
  assert.equal(greetingAt(start - 1), null);
  assert.equal(greetingAt(start).effect, event.effect);
  assert.equal(greetingAt(end - 1).name, event.name);
  assert.equal(greetingAt(end), null);
  assert.equal(nextLocalMidnight(start), end);
  assert.equal(previewInstant(event.date, "start"), start - 10000);
  assert.equal(previewInstant(event.date, "end"), end - 10000);
}
assert.equal(previewInstant("reveal"), revealAt - 10000);
assert.equal(previewInstant("birthday"), revealAt);
assert.equal(previewInstant("bogus"), null);
assert.equal(
  validateConfig({ card: { person: "A guest" } }).card.person,
  "A guest",
);
assert.equal(validateConfig({ events: [] }).events.length, 0);
assert.throws(() => validateConfig({ revealDate: "2030-02-30" }));
assert.throws(() => validateConfig({ utcOffset: "+15:00" }));
assert.throws(() => validateConfig({ music: { volume: 2 } }));
assert.throws(() =>
  validateConfig({ music: { tracks: { birthday: "../bad.mp3" } } }),
);
assert.throws(() =>
  validateConfig({ theme: { flowerColors: { violet: "not-a-color" } } }),
);
const hostile = '</script><script>alert("sample")</script>\u2028&';
assert(!scriptJson({ message: hostile }).includes("</script>"));
assert.equal(JSON.parse(scriptJson({ message: hostile })).message, hostile);
const custom = {
  siteTitle: "Sample <title>",
  revealDate: "2031-08-20",
  revealTime: "05:30:00",
  utcOffset: "+05:30",
  card: { person: "Example Visitor", message: hostile },
  events: [],
};
const child = spawnSync(
  process.execPath,
  [
    "--input-type=module",
    "-e",
    `
 import assert from 'node:assert/strict';
 import {config,revealAt} from './src/server/config.js';
 import {renderScene} from './api/page.js';
 import {nextLocalMidnight} from './src/server/greetings.js';
 assert.equal(revealAt,Date.parse('2031-08-20T00:00:00Z'));
 assert.equal(nextLocalMidnight(revealAt),Date.parse('2031-08-20T18:30:00Z'));
 assert(!renderScene('countdown').includes('Example Visitor'));
 const html=renderScene('birthday');
 assert(html.includes('Example Visitor')&&html.includes('Sample &lt;title&gt;'));
 assert(!html.includes(config.card.message));
 assert.equal([...html.matchAll(/<script>([\\s\\S]*?)<\\/script>/g)].length,2);
`,
  ],
  {
    encoding: "utf8",
    env: { ...process.env, STARLIGHT_CONFIG_JSON: JSON.stringify(custom) },
  },
);
assert.equal(child.status, 0, child.stderr);
console.log(
  "Passed seasonal boundaries, custom offset, runtime configuration, validation and script-safe escaping.",
);

const script = waiting.match(/<script>([\s\S]*?)<\/script>/)[1];
const chunks = Array.from(
  scene.matchAll(/<script>([\s\S]*?)<\/script>/g),
  (m) => m[1],
);
assert.equal(chunks.length, 2);
new Function(script);
new Function("(()=>{" + chunks.join("\n") + "\n})();");
assert.doesNotMatch(script, /location\.(replace|reload|assign)\(/);
assert(scene.includes("addEventListener('birthday-start'"));
assert(script.includes("new Event('birthday-start')"));
const check = new Function(
  "root",
  "ms",
  "settings",
  script.slice(
    script.indexOf("const dateLine ="),
    script.indexOf("let prior ="),
  ) +
    "showDate(ms);return [dateLine.dateTime,dateLine.textContent,format(4176*3600+57*60+33)]",
);
const doc = { querySelector: () => ({}) };
assert.deepEqual(
  check(doc, Date.parse("2031-08-19T18:29:59Z"), { offsetMinutes: 330 }),
  ["2031-08-19", "19 August 2031", ["174", "00", "57", "33"]],
);
assert.equal(
  check(doc, Date.parse("2031-08-19T18:30:00Z"), { offsetMinutes: 330 })[0],
  "2031-08-20",
);
for (const label of ["DAYS", "HRS", "MINS", "SECS"])
  assert(waiting.includes("<small>" + label + "</small>"));
console.log(
  "Passed script parsing, non-reload handoff, countdown labels, and date display.",
);

// Test failed-fetch recovery and in-page release without WebGL.
const noop = () => {};
const el = {
  style: {},
  classList: { add: noop },
  setAttribute: noop,
  append: noop,
  remove: noop,
  scrollWidth: 500,
  getContext: () => new Proxy({}, { get: () => noop }),
  querySelectorAll: () => [{}, {}, {}, {}],
};
let requests = 0,
  removed = false,
  started = false;
const gate = {
  shadowRoot: { querySelector: () => el },
  animate: () => ({ finished: Promise.resolve() }),
  remove() {
    removed = true;
  },
};
const docMock = {
  getElementById: () => gate,
  addEventListener: noop,
  head: el,
  body: { append: noop },
  fonts: { ready: Promise.resolve() },
  createElement: () => ({}),
};
const env = {
  document: docMock,
  matchMedia: () => ({ matches: true }),
  innerWidth: 390,
  innerHeight: 844,
  devicePixelRatio: 2,
  addEventListener: noop,
  removeEventListener: noop,
  setInterval: noop,
  clearInterval: noop,
  setTimeout: (f, ms) => {
    if (ms < 3000) queueMicrotask(f);
  },
  clearTimeout: noop,
  requestAnimationFrame: queueMicrotask,
  window: {
    dispatchEvent: (e) => {
      started = removed && e.type === "birthday-start";
    },
  },
  DOMParser: class {
    parseFromString() {
      return {
        title: config.siteTitle,
        scripts: chunks.map((textContent) => ({ textContent })),
        getElementById: () => el,
        querySelectorAll: () => [],
        body: { children: [] },
      };
    }
  },
  fetch: async (url) => {
    if (url === "/api/time")
      return {
        ok: true,
        json: async () => ({ ready: true, now: revealAt, midnight: revealAt }),
      };
    assert.equal(url, "/api/page");
    if (++requests === 1) throw Error();
    await new Promise((r) => setTimeout(r, 10));
    return { ok: true, text: async () => scene };
  },
};
new Function(...Object.keys(env), script)(...Object.values(env));
await new Promise((r) => setTimeout(r, 100));
assert.equal(requests, 2);
assert(started);
assert.equal(docMock.title, config.siteTitle);
console.log(
  "Passed simulated network retry and countdown-to-birthday handoff.",
);

const server = createPreviewServer();
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
try {
  const base = "http://127.0.0.1:" + server.address().port;
  assert((await (await fetch(base)).text()).includes("Local preview"));
  for (const e of config.events) {
    const html = await (await fetch(base + "/view?event=" + e.date)).text();
    assert(html.includes("Preview menu"));
    const info = await (await fetch(base + "/api/time")).json();
    assert.equal(info.greeting.effect, e.effect);
    assert(!info.ready);
  }
  await fetch(base + "/view?event=normal");
  assert.equal((await (await fetch(base + "/api/time")).json()).greeting, null);
  await fetch(base + "/view?event=reveal");
  assert(!(await (await fetch(base + "/api/time")).json()).ready);
  await fetch(base + "/view?event=birthday");
  assert((await (await fetch(base + "/api/time")).json()).ready);
  assert.equal(await (await fetch(base + "/api/page")).text(), scene);
  for (const path of [
    "/view?event=bogus",
    "/src/scenes/birthday.html",
    "/config.local.json",
    "/config.example.json",
    "/src/server/config.js",
    "/music/missing.mp3",
  ]) {
    assert.equal(
      (await fetch(base + path)).status,
      path.startsWith("/view") ? 400 : 404,
    );
  }
} finally {
  await new Promise((resolve) => server.close(resolve));
}
console.log("Passed preview routes and direct source-file isolation.");

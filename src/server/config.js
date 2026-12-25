import { readFileSync } from "node:fs";
import defaults from "../../config.example.json" with { type: "json" };

export const effects = ["christmas", "new-year", "valentine", "may-birthday"];
export const sceneKeys = ["normal", ...effects, "birthday"];
const merge = (base, custom) => {
  if (!custom || typeof custom !== "object" || Array.isArray(custom))
    throw new Error("Configuration must be a JSON object");
  return Object.fromEntries(
    Object.entries(base).map(([key, val]) => {
      if (!Object.hasOwn(custom, key)) return [key, val];
      return [
        key,
        val && typeof val === "object" && !Array.isArray(val)
          ? merge(val, custom[key])
          : custom[key],
      ];
    }),
  );
};
function requireValue(condition, label) {
  if (!condition) throw new Error("Invalid configuration: " + label);
}
const isText = (x) => typeof x === "string";
const isBoolean = (x) => typeof x === "boolean";
const isDate = (x) =>
  isText(x) &&
  /^\d{4}-\d{2}-\d{2}$/.test(x) &&
  Number.isFinite(Date.parse(x + "T00:00:00Z")) &&
  new Date(x + "T00:00:00Z").toISOString().slice(0, 10) === x;
export function validateConfig(custom) {
  const c = merge(defaults, custom);
  requireValue(isText(c.siteTitle) && c.siteTitle.trim(), "siteTitle");
  requireValue(isDate(c.revealDate), "revealDate (YYYY-MM-DD)");
  requireValue(
    isText(c.revealTime) &&
      /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(c.revealTime),
    "revealTime (HH:MM:SS)",
  );
  requireValue(
    isText(c.utcOffset) &&
      /^[+-](?:0\d|1[0-4]):[0-5]\d$/.test(c.utcOffset) &&
      Math.abs(offsetMinutes(c.utcOffset)) <= 840,
    "utcOffset (e.g. +05:30)",
  );
  for (const field of [
    "person",
    "recipient",
    "message",
    "sender",
    "closing",
    "watermarkName",
    "giftText",
  ])
    requireValue(isText(c.card[field]), "card." + field);
  requireValue(c.card.person.trim(), "card.person");
  for (const field of ["showDate", "cycleGreetings"])
    requireValue(isBoolean(c.card[field]), "card." + field);
  requireValue(
    Number.isInteger(c.theme.skySeed) &&
      c.theme.skySeed >= 0 &&
      c.theme.skySeed <= 4294967295,
    "theme.skySeed",
  );
  for (const field of ["showChess", "showConstellation", "showMoon"])
    requireValue(isBoolean(c.theme[field]), "theme." + field);
  requireValue(
    ["elegant", "handwritten"].includes(c.theme.nameStyle),
    "theme.nameStyle",
  );
  for (const [key, color] of Object.entries(c.theme.flowerColors))
    requireValue(
      isText(color) && /^#[0-9a-f]{6}$/i.test(color),
      "theme.flowerColors." + key,
    );
  for (const field of ["enabled", "autoStart"])
    requireValue(isBoolean(c.music[field]), "music." + field);
  requireValue(
    typeof c.music.volume === "number" &&
      c.music.volume >= 0 &&
      c.music.volume <= 1,
    "music.volume",
  );
  for (const [key, name] of Object.entries(c.music.tracks))
    requireValue(
      name === null || (isText(name) && /^[A-Za-z0-9_-]+\.mp3$/i.test(name)),
      "music.tracks." + key + " (MP3 basename or null)",
    );
  requireValue(Array.isArray(c.events), "events array");
  const seen = new Set();
  c.events = c.events.map((item) => {
    requireValue(
      item &&
        isDate(item.date) &&
        effects.includes(item.effect) &&
        !seen.has(item.date),
      "event date/effect; dates must be unique",
    );
    for (const key of ["greeting", "name", "note"])
      requireValue(isText(item[key]), "event." + key);
    seen.add(item.date);
    const { date, effect, greeting, name, note } = item;
    return { date, effect, greeting, name, note };
  });
  return c;
}
export function offsetMinutes(offset) {
  const sign = offset[0] === "-" ? -1 : 1;
  return sign * (Number(offset.slice(1, 3)) * 60 + Number(offset.slice(4, 6)));
}
function loadConfig() {
  if (process.env.STARLIGHT_CONFIG_JSON)
    return validateConfig(JSON.parse(process.env.STARLIGHT_CONFIG_JSON));
  try {
    return validateConfig(
      JSON.parse(
        readFileSync(
          new URL("../../config.local.json", import.meta.url),
          "utf8",
        ),
      ),
    );
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }
  return validateConfig({});
}
export const config = loadConfig();
export const offsetMs = offsetMinutes(config.utcOffset) * 60000;
export const revealAt = Date.parse(
  config.revealDate + "T" + config.revealTime + config.utcOffset,
);
export const dateLabel = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(new Date(config.revealDate + "T00:00:00Z"));
// The countdown receives no letter, name, personal theme-specific text or future event list.
export function sceneConfig(scene) {
  const shared = {
    siteTitle: config.siteTitle,
    offsetMinutes: offsetMinutes(config.utcOffset),
    music: config.music,
    theme: { showChess: config.theme.showChess },
  };
  return scene === "birthday"
    ? { ...shared, card: config.card, theme: config.theme, dateLabel }
    : shared;
}
export function scriptJson(value) {
  return JSON.stringify(value).replace(
    /[<>&\u2028\u2029]/g,
    (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"),
  );
}

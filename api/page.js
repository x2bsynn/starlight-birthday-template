import { readFileSync } from "node:fs";
import { clock, send } from "../src/server/clock.js";
import { sceneConfig, scriptJson, config } from "../src/server/config.js";

const escapeHTML = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export function renderScene(scene) {
  const source = readFileSync(
    new URL("../src/scenes/" + scene + ".html", import.meta.url),
    "utf8",
  );
  return source.replace(
    /__STARLIGHT_TITLE__|\/\*__STARLIGHT_CONFIG__\*\/null/g,
    (token) =>
      token === "__STARLIGHT_TITLE__"
        ? escapeHTML(config.siteTitle)
        : scriptJson(sceneConfig(scene)),
  );
}
export default function page(req, res) {
  send(
    req,
    res,
    "text/html",
    renderScene(clock().ready ? "birthday" : "countdown"),
  );
}

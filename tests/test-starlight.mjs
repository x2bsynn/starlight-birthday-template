import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const countdown = readFileSync("src/scenes/countdown.html", "utf8");
const birthday = readFileSync("src/scenes/birthday.html", "utf8");
assert.match(countdown, /const count\s*=\s*Math\.min\(w,\s*h\)\s*<\s*600\s*\?\s*16\s*:\s*26;/);
assert(
  /const a\s*=\s*birds\[j\]\[2\]\s*\+\s*u\s*\*\s*1\.85,\s*k\s*=\s*1\s*\+\s*2\.6\s*\*\s*Math\.max\(0,\s*1\s*-\s*u\s*\/\s*\.85,\s*\(t\s*-\s*3\.45\s*-\s*j\s*\*\s*\.025\)\s*\/\s*\.9\);/.test(
    countdown,
  ),
);
assert.match(
  countdown,
  /if\s*\(t\s*<\s*5\.7\)\s*requestAnimationFrame\(paint\);\s*else\s*done\(\)/,
);
assert.match(countdown, /duration:\s*950,\s*fill:\s*'forwards'/);
assert(
  /const face\s*=\s*i\s*\?\s*getComputedStyle\(document\.getElementById\('name'\)\)\.fontFamily/.test(
    countdown,
  ),
);
assert.match(countdown, /window\.writtenIntro\s*=\s*true/);
assert.match(birthday, /#name\s*\{\s*font-family:\s*Celebrant,/);
assert.equal(
  JSON.parse(birthday.match(/const birthdayGreetings = (\[\[.*?\]\])/)[1])
    .length,
  16,
);
assert.match(birthday, /size\s*\*\s*available\s*\*\s*\.94\s*\/\s*width/);
assert(!countdown.includes("card.message"));
console.log(
  "Passed Starlight swarm density, original flight path, original timings, caption font, mobile fit, name privacy, and 16-language preservation.",
);

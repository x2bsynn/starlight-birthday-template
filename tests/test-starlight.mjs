import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const countdown = readFileSync("src/scenes/countdown.html", "utf8");
const birthday = readFileSync("src/scenes/birthday.html", "utf8");
assert(countdown.includes("const count=Math.min(w,h)<600?16:26;"));
assert(
  countdown.includes(
    "const a=birds[j][2]+u*1.85,k=1+2.6*Math.max(0,1-u/.85, (t-3.45-j*.025)/.9);",
  ),
);
assert(countdown.includes("if(t<5.7)requestAnimationFrame(paint);else done()"));
assert(countdown.includes("duration:950,fill:'forwards'"));
assert(
  countdown.includes(
    "const face=i?getComputedStyle(document.getElementById('name')).fontFamily",
  ),
);
assert(countdown.includes("window.writtenIntro=true"));
assert.match(birthday, /#name \{font-family:Celebrant,/);
assert.equal(
  JSON.parse(birthday.match(/const birthdayGreetings = (\[\[.*?\]\])/)[1])
    .length,
  16,
);
assert(birthday.includes("size*available*.94/width"));
assert(!countdown.includes("card.message"));
console.log(
  "Passed Starlight swarm density, original flight path, original timings, caption font, mobile fit, name privacy, and 16-language preservation.",
);

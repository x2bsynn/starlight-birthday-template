import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const scene = readFileSync("src/scenes/birthday.html", "utf8");
const begin = scene.slice(
  scene.indexOf("    function begin()"),
  scene.indexOf("    const butterflies ="),
);
const delivery = scene.slice(
  scene.indexOf("    function finishBouquet()"),
  scene.indexOf("    // A comet curves"),
);
const open = scene.slice(
  scene.indexOf("    async function openLetter()"),
  scene.indexOf("    // The envelope, seal"),
);
const activation = scene.slice(
  scene.indexOf("    function activateLetter("),
  scene.indexOf("    function closeLetter("),
);
const factory = new Function(
  "reduced",
  `
let now=0, deadlineCount=0, pending=new Map(), openCount=0, phase=-1;
const performance={now:()=>now}, failedLayers=new Set();
const setTimeout=(fn,ms)=>{const id=++deadlineCount;pending.set(id,{at:now+ms,fn});return id};
const clearTimeout=id=>pending.delete(id);
const classes=new Set();
const promptBtn=Object.assign(new EventTarget(),{hidden:true,disabled:false,
  get className(){return [...classes].join(' ')},
  set className(s){classes.clear();for(const c of s.split(' '))if(c)classes.add(c)},
  classList:{add(...cs){cs.forEach(c=>classes.add(c))},remove(...cs){cs.forEach(c=>classes.delete(c))}},
  querySelector(){return{getAnimations:()=>[{animationName:'drawLetter',finished:new Promise(()=>{})}]}}
});
const reading={scrollTop:100};
const dlg={open:false,showModal(){this.open=true;openCount++},close(){this.open=false},querySelector:()=>reading};
const mail=Object.assign(new EventTarget(),{hidden:true}),trail={hidden:true},document={body:{className:''}},window={};
const $=id=>({prompt:promptBtn,letter:dlg,mail}[id]);
let openingId=0,opening=false,start=0,manual=false,tx=0,ty=0,rx=0,ry=0,zoom=1,targetZoom=1,bloom=0,cinematicCenter=0,deliveryTimers=[],wishIndex=0;
function clearFlight(){trail.hidden=true}
function closeLetter(dlg){dlg.close()}
function setOrbit(){} function clearInterval(){} function showGreeting(){} function updateText(){} function startGreetingCycle(){} function fitWish(){} function fitName(){}
function safelyAnimate(_,fn){fn()}
${begin}
${delivery}
${open}
${activation}
function tick(ms){const end=now+ms;while(true){const job=[...pending.entries()].filter(([_,q])=>q.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!job)break;now=job[1].at;pending.delete(job[0]);job[1].fn()}now=end}
return {begin,tick,openLetter,dlg,mail,promptBtn,reading,state:()=>({phase,openCount,opening,body:document.body.className})}
`,
);
for (const reduced of [false, true]) {
  const x = factory(reduced),
    scale = reduced ? 0.3 : 1;
  x.begin();
  assert(x.mail.hidden && x.promptBtn.hidden);
  // No requestAnimationFrame is ever called: these deadlines must work without rendering.
  x.tick(23500 * scale);
  assert.equal(x.mail.hidden, false);
  assert.equal(x.state().body, "");
  x.tick(2240 * scale + 1);
  assert.equal(x.state().phase, 4);
  assert.equal(x.promptBtn.hidden, false);
  assert.equal(x.promptBtn.disabled, false);
  x.promptBtn.dispatchEvent(new Event("click", { cancelable: true }));
  x.promptBtn.dispatchEvent(new Event("click", { cancelable: true }));
  if (!reduced) {
    assert.equal(x.dlg.open, false);
    x.tick(1181);
  }
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
  assert(x.dlg.open);
  assert.equal(x.state().openCount, 1);
  assert.equal(x.reading.scrollTop, 0);
  assert(x.promptBtn.hidden);
  x.dlg.close();
  await x.openLetter();
  assert(x.dlg.open);
  assert.equal(x.state().openCount, 2);
  x.begin();
  assert(!x.dlg.open && x.mail.hidden && x.promptBtn.hidden);
  x.tick(1000);
  x.begin();
  x.tick(23500 * scale - 1);
  assert(x.mail.hidden);
  x.tick(2242 * scale + 5);
  assert.equal(x.promptBtn.disabled, false);
  assert.equal(x.state().phase, 4);
}
assert.match(
  scene,
  /#prompt\s*\{\s*z-index:\s*12\s*!important;\s*pointer-events:\s*auto;\s*touch-action:\s*manipulation/,
);
assert.match(
  scene,
  /#flight\s*\{\s*z-index:\s*9\s*!important;\s*pointer-events:\s*none\s*!important/,
);
assert.match(
  scene,
  /@font-face\s*\{\s*font-family:\s*Celebrant;\s*src:\s*url\(data:font\/ttf;base64,/,
);
console.log(
  "Passed envelope click binding, letter watchdog without graphics, normal and reduced-motion arrival, hung CSS animation timeout, double click, reopening, replay timer cancellation, touch and layer rules, embedded celebrant font.",
);

import { createCanvas, loadImage } from "@napi-rs/canvas";
import { readFileSync, writeFileSync } from "node:fs";
import { once } from "node:events";
import { logo } from "./brand.mjs";

const W = 1920,
  H = 1080,
  canvas = createCanvas(W, H),
  c = canvas.getContext("2d");
const hero = await loadImage("hero.webp");
const proof = readFileSync("proof.txt", "utf8");
const paths = [...proof.matchAll(/<code>(.*?)<\/code>/g)].map((m) => m[1]);
const list = proof
  .split("\n")
  .filter((x) => x.startsWith("- [ ]"))
  .map((x) => x.slice(6));
const commands = proof.split("\n").filter((x) => x.startsWith("kujo run "));
const ink = "#090909",
  white = "#fff",
  gray = "#dedede";
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - (1 - clamp(x)) ** 4;
function box(x, y, w, h, col = ink) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}
function text(str, x, y, size, col = ink, align = "left") {
  c.font = size + 'px "Departure Mono"';
  c.fillStyle = col;
  c.textAlign = align;
  c.fillText(String(str), x, y);
}
function tag(str, x, y, size = 40) {
  c.font = size + 'px "Departure Mono"';
  box(x, y, c.measureText(str).width + 42, size + 32);
  text(str, x + 21, y + size + 8, size, white);
}
function sheet(x, y, w, h) {
  box(x + 12, y + 12, w, h);
  box(x, y, w, h);
  box(x + 4, y + 4, w - 8, h - 8, white);
}
function head(str, detail) {
  text(str, 110, 113, 38);
  text(detail, 1810, 113, 33, ink, "right");
  box(110, 148, 1700, 4);
}
function printLine(str, x, y, size, t) {
  c.font = size + 'px "Departure Mono"';
  const width = Math.ceil(c.measureText(str).width) + 8;
  c.save();
  c.beginPath();
  c.rect(x - 1, y - size, width * ease(t / 0.7), size * 1.4);
  c.clip();
  text(str, x, y, size);
  c.restore();
}
function title(t, end) {
  // Reveal the website's print in alternating bands.
  for (let i = 0; i < 54; i++) {
    const x = 1920 * (1 - ease((t - 0.12 * (i % 3) - 0.003 * i) / 0.7));
    c.save();
    c.beginPath();
    c.rect(x, 20 * i, 1920, 20);
    c.clip();
    c.drawImage(hero, 0, 0, W, H);
    c.restore();
  }
  const grad = c.createLinearGradient(725, 0, 1110, 0);
  grad.addColorStop(0, white);
  grad.addColorStop(1, "rgba(255,255,255,0)");
  box(0, 0, 1110, H, grad);
  const y = 439 + 92 * (1 - ease(t / 0.57));
  if (end) logo(c, 112, y - 111, 118);
  else tag("KUJO  /  CODE REVIEW", 111, 180, 33);
  text("PatchBrief", end ? 261 : 103, y, end ? 115 : 146);
  if (t > 0.26) {
    if (end) {
      tag("github.com/kujolang/patchbrief", 112, 551, 43);
      text("BUILT WITH KUJO", 113, 759, 37);
    } else {
      text("All three files.", 111, 600, 73);
      tag("One review note.", 110, 661, 64);
    }
  }
}
function hook(t) {
  head("WORKING TREE", "PATCH  /  20eee97");
  text("3 files changed.", 99, 354, 131);
  const p = ease((t - 1.44) / 0.57);
  for (let i = 0; i < 3; i++) {
    const a = ease((t - i * 0.19) / 0.52),
      x = 115 + i * 582;
    c.save();
    c.translate(x, 448 + 460 * (1 - a));
    c.globalAlpha = a * (i === 1 ? 1 : 1 - 0.82 * p);
    sheet(0, 0, 514, 232);
    text(["SRC", "TEST", "DOC"][i], 39, 86, 50);
    text("0" + (i + 1), 469, 84, 42, ink, "right");
    for (let j = 0; j < 4; j++)
      box(41, 121 + 20 * j, [415, 308, 370, 166][(j + i) % 4], 7);
    c.restore();
  }
  if (p) {
    c.save();
    c.globalAlpha = p;
    tag("git diff --name-only", 112, 789, 61);
    text("1 file listed", 1810, 863, 70, ink, "right");
    c.restore();
  }
}
function states(t) {
  head("ONE PATCH  /  THREE STATES", "git status --short");
  const entries = [
    [1, "UNSTAGED", " M"],
    [0, "STAGED", "M "],
    [2, "UNTRACKED", "??"],
  ];
  entries.forEach(([i, state, symbol], j) => {
    const p = ease((t - [0, 1.36, 2.83][j]) / 0.5);
    if (!p) return;
    c.save();
    c.globalAlpha = p;
    c.translate(110 - 126 * (1 - p), 243 + j * 217);
    box(0, 0, 1700, 172, ink);
    text(symbol, 66, 112, 62, white);
    box(207, 4, 1489, 164, white);
    text(state, 244, 58, 33, "#555");
    text(paths[i], 244, 130, 52);
    c.restore();
  });
}
const cache = new Map();
async function press(t) {
  const f = Math.min(119, Math.max(0, Math.round(t * 24)));
  if (!cache.has(f)) cache.set(f, await loadImage("frames/" + f + ".png"));
  // The 960px crop contains the full travel of the three strips.
  c.drawImage(cache.get(f), 480, 0, 960, 1080, 901, 0, 960, 1080);
  tag("BEFORE YOU SWITCH TASKS", 110, 175, 36);
  text("Make the", 104, 419, 116);
  text("handoff.", 104, 548, 116);
  printLine("$ patchbrief handoff", 111, 731, 59, t - 0.3);
  if (t > 2.88) tag("3 files listed", 111, 794, 43);
}
function review(t) {
  head("HANDOFF NOTE", "01  /  FOR THE REVIEWER");
  text("What changed", 104, 321, 81);
  text("Reviewer notes", 1045, 321, 73);
  box(978, 250, 4, 627);
  paths.forEach((path, i) => {
    const y = 449 + 135 * i;
    box(110, y + 47, 818, 3, gray);
    if (path.length > 32) {
      printLine("docs/audits/", 110, y - 41, 38, t - 0.16 * i);
      printLine(path.split("/").pop(), 110, y + 15, 41, t - 0.16 * i - 0.12);
    } else printLine(path, 110, y, 43, t - 0.16 * i);
  });
  list.forEach((line, i) => {
    const p = ease((t - 0.6 - 0.32 * i) / 0.39);
    c.save();
    c.globalAlpha = p;
    const y = 445 + i * 108 + 28 * (1 - p);
    box(1053, y - 36, 37, 37);
    box(1057, y - 32, 29, 29, white);
    text(line, 1114, y, 35);
    c.restore();
  });
}
function agent(t) {
  head("HANDOFF NOTE", "02  /  FOR THE NEXT AGENT");
  text("Pick up the work.", 102, 355, 125);
  commands.forEach((line, i) => {
    const p = ease((t - 0.12 - i * 0.94) / 0.68);
    c.save();
    c.beginPath();
    c.rect(110, 465 + 184 * i, 1700 * p, 150);
    c.clip();
    box(110, 465 + 184 * i, 1700, 150);
    text("$ " + line, 155, 562 + 184 * i, 58, white);
    c.restore();
  });
}
function payoff(t) {
  const p = ease(t / 0.6);
  for (let i = 0; i < 3; i++) {
    const dx = (i - 1) * 422 * (1 - p);
    c.save();
    c.translate(960 + dx, 341);
    c.rotate((i - 1) * 0.18 * (1 - p));
    sheet(-158, -194, 316, 388);
    for (let j = 0; j < 3; j++) {
      box(-121, -153 + 106 * j, 49, 75);
      for (let k = 0; k < 4; k++)
        box(-54, -148 + 106 * j + 17 * k, k === 3 ? 96 : 168, 7);
    }
    c.restore();
  }
  text("Three files.", 960, 729, 113, ink, "center");
  if (t > 0.66) text("One handoff.", 960, 863, 113, ink, "center");
}
const cuts = [4.34, 7.9, 12.5, 16.96, 20.86, 24.52, 27.17];
async function draw(t) {
  box(0, 0, W, H, white);
  const i = cuts.filter((x) => t >= x).length,
    u = t - (cuts[i - 1] || 0);
  if (i === 0) hook(u);
  else if (i === 1 || i === 7) title(u, i === 7);
  else if (i === 2) states(u);
  else if (i === 3) await press(u);
  else if (i === 4) review(u);
  else if (i === 5) agent(u);
  else payoff(u);
  for (const at of cuts) {
    const p = (t - at + 0.16) / 0.32;
    if (p > 0 && p < 1) {
      const y = Math.round(2160 * p) - 1080;
      box(0, y, W, H);
      for (let x = 28; x < W; x += 53) box(x, y + H - 34, 25, 15, white);
    }
  }
}
if (process.argv.includes("preview")) {
  for (const t of [3, 6, 12, 16, 20, 23, 26, 29]) {
    if (t === 16 && process.argv.includes("--no-insert")) continue;
    await draw(t);
    writeFileSync(
      "preview" + String(t).padStart(2, "0") + ".png",
      canvas.toBuffer("image/png"),
    );
  }
} else
  for (let i = 0; i < 720; i++) {
    await draw(i / 24);
    if (!process.stdout.write(canvas.data()))
      await once(process.stdout, "drain");
  }

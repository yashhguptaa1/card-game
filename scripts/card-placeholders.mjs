// Original geometric landscapes. Never overwrite a replacement illustration.
import { chromium } from "@playwright/test";
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
const root = new URL("../", import.meta.url);
const out = new URL("apps/web/public/cards/", root);
await mkdir(out, { recursive: true });
const names = JSON.parse(
  (await readFile(new URL("packages/cards/names.json", root), "utf8")).trim(),
);
const browser = await chromium.launch(
  process.env.ART_BROWSER ? { channel: process.env.ART_BROWSER } : {},
);
try {
  const page = await browser.newPage();
  for (const { referenceId: id } of Object.values(names)) {
    const file = new URL(id + ".webp", out);
    if (
      await access(file).then(
        () => true,
        () => false,
      )
    )
      continue;
    const url = await page.evaluate(draw, id);
    if (!url.startsWith("data:image/webp;")) throw Error("WebP unavailable");
    await writeFile(file, Buffer.from(url.split(",")[1], "base64"), {
      flag: "wx",
    });
  }
} finally {
  await browser.close();
}
function draw(id) {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 720;
  const c = canvas.getContext("2d");
  let seed = [...id].reduce((v, k) => Math.imul(v, 31) + k.charCodeAt(0), 1);
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const realm = id.startsWith("nr_"),
    beast = id.startsWith("mo_");
  const [night, mid, glow, light] = realm
    ? ["#081b37", "#107182", "#73e6ce", "#fff1bf"]
    : beast
      ? ["#240e2b", "#a03041", "#ff9650", "#ffe7a6"]
      : ["#191438", "#5f508c", "#eab173", "#fff2c8"];
  const sky = c.createLinearGradient(0, 0, 0, 550);
  [night, mid, glow].forEach((v, i) => sky.addColorStop(i / 2, v));
  c.fillStyle = sky;
  c.fillRect(0, 0, 480, 720);
  function path(d, fill, stroke, width = 2) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(p);
    }
  }
  function circle(x, y, r, color, ring = false) {
    c.beginPath();
    c.arc(x, y, r, 0, 2 * Math.PI);
    if (ring) {
      c.lineWidth = 2;
      c.strokeStyle = color;
      c.stroke();
    } else {
      c.fillStyle = color;
      c.fill();
    }
  }
  for (let i = 0; i < 115; i++)
    circle(rand() * 480, rand() * 400, rand() * 2, light + "aa");
  const y = 246 + rand() * 32;
  c.save();
  c.translate(240, y);
  for (let i = 0; i < 48; i++) {
    c.rotate(Math.PI / 24);
    path("M0 -133L0 -" + (i % 6 ? 140 : 164), null, light + "aa", 2);
  }
  circle(0, 0, 126, light, true);
  circle(0, 0, 113, light);
  c.scale(0.94, 0.94);
  if (realm) {
    path(
      "M-83 58V-34H-68V-18H-52V-34H-38V7H-26V-47H-35L0 -94L35 -47H26V7H38V-34H52V-18H68V-34H83V58L0 96Z",
      night,
    );
    path("M-13 82V45Q0 21 13 45V82L0 89ZM-5 -29H5V-6H-5Z", light);
  } else if (beast) {
    for (const flip of [1, -1]) {
      c.save();
      c.scale(flip, 1);
      path(
        "M0 -18L28 -34L42 -67L37 -95L58 -63L51 -33L75 -47L89 -85L91 -36L56 -8L84 -10L48 25L35 68L0 98Z",
        night,
      );
      path("M11 23L42 6L30 28L15 34ZM3 69L15 64L4 78Z", glow);
      c.restore();
    }
  } else {
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      path("M0 -104L23 -24L0 -38L-23 -24Z", night);
    }
    circle(0, 0, 32, night);
    circle(0, 0, 13, light);
  }
  c.restore();
  for (let layer = 0; layer < 4; layer++) {
    const base = 475 + layer * 52;
    let d = "M-20 730";
    for (let x = -20; x < 540; x += 48)
      d += "L" + x + " " + (base - rand() * 94 - Math.abs(x - 240) * 0.23);
    path(
      d + "V730Z",
      [mid, night + "88", night + "bb", night][layer],
      light + "40",
    );
  }
  for (let i = 0; i < 56; i++) {
    const x = rand() * 480,
      h = 18 + rand() * 115 + Math.abs(x - 240) * 0.28;
    c.save();
    c.translate(x, 640 + rand() * 65);
    c.scale(h / 110, h / 110);
    path("M-23 0L-9 -33H-19L-6 -62H-12L0 -110L12 -62H6L19 -33H9L23 0Z", night);
    c.restore();
  }
  c.strokeStyle = light + "aa";
  c.lineWidth = 3;
  c.strokeRect(15, 15, 450, 690);
  path(
    "M15 80L80 15M400 15L465 80M15 640L80 705M400 705L465 640",
    null,
    light,
    4,
  );
  path("M240 50L250 66L240 82L230 66ZM240 618L252 639L240 660L228 639Z", light);
  return canvas.toDataURL("image/webp", 0.83);
}

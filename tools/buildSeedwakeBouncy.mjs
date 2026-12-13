// Repack MEADOW-BOUNCY for the old 64px Phaser and CSS grids. Use the same
// repaired sleeves and keyed action poses as the Arcade and current campaign.
// Rebuild locally with node tools/buildSeedwakeBouncy.mjs --write.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { PHYSICAL_PAL_ART } from "../src/components/learn/games/shared/physicalPalArtData.js";
import actions from "../src/features/soundSeekers/v3/content/heroActions.json" with { type: "json" };

const folder = "public/game-assets/quest-pixel/seedwake/characters-premium/bouncy";
const walk = PHYSICAL_PAL_ART.bouncy;
const action = actions.bouncy;
const lantern = "/game-assets/quest-pixel/seedwake/scenery-premium/seed-lantern.png";
const sources = new Set([
  "/src/components/learn/games/shared/bouncyLocomotion.js",
  "/src/utils/repairedImageVersion.js",
  "/src/utils/imageVersion.js",
  "/src/data/generated/repairedImageRevisions.generated.js",
  "/src/features/soundSeekers/v3/render/heroMotion.js",
  "/src/features/soundSeekers/v3/content/heroAnimations.json",
  lantern, walk.runtime, action.src
]);
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  // Use the real browser compositor entirely offline.
  await page.route("**/*", route => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/") return route.fulfill({ contentType: "text/html", body: "<!doctype html>" });
    if (!sources.has(path)) return route.abort();
    return route.fulfill({ path: path.startsWith("/src/") ? path.slice(1) : "public" + path });
  });
  await page.goto("http://seedwake.test/");
  const sheets = await page.evaluate(async ({ walk, action, lantern }) => {
    const { composeBouncyLocomotion } = await import("/src/components/learn/games/shared/bouncyLocomotion.js");
    const { keyCampaignHeroPixels } = await import("/src/features/soundSeekers/v3/render/heroMotion.js");
    async function load(src) {
      const image = new Image();
      image.src = src;
      await image.decode();
      return image;
    }
    function surface(width, height) {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      return ctx;
    }
    const poses = await load(action.src);
    const plant = await load(lantern);
    const movement = composeBouncyLocomotion(walk, await load(walk.runtime));
    if (!(movement instanceof HTMLCanvasElement)) throw Error("Check Bouncy's registered arm positions before repacking.");
    const sheets = Object.fromEntries(["walk", "idle", "item", "jump"].map(name => [name, surface(256, name === "walk" ? 256 : 64)]));
    // Original row order: towards the child, right, left, away. Hold each
    // planted stance between the alternating strides. Keep the head centred.
    const target = sheets.walk;
    [0, 3, 2, 1].forEach((direction, row) => {
      [0, 1, 0, 2].forEach((stride, col) => {
        const { cell: [x,y,r,b], anchor, mirror } = walk.frames[direction + stride * 4];
        target.save();
        target.translate(col * 64 + 32, row * 64 + 58);
        target.scale((mirror ? -1 : 1) * 0.15, 0.15);
        target.drawImage(movement, x, y, r-x, b-y, -(r-x)/2, -anchor[1], r-x, b-y);
        target.restore();
      });
    });
    for (const [name, sequence] of Object.entries({
      idle: ["rest", "rest", "blink", "rest"],
      item: ["reach", "crouch", "reach", "cheer"],
      jump: ["rest", "crouch", "air", "cheer"]
    })) {
      const ctx = sheets[name];
      sequence.forEach((pose, col) => {
        const frame = action.frames.find(entry => entry.pose === pose);
        const { width, height, x, y, anchorX, anchorY } = frame;
        const source = surface(width, height);
        source.drawImage(poses, x, y, width, height, 0, 0, width, height);
        const pixels = source.getImageData(0, 0, width, height);
        keyCampaignHeroPixels(pixels.data);
        source.putImageData(pixels, 0, 0);
        for (const box of frame.cropExclusions || []) source.clearRect(box.x, box.y, box.width, box.height);
        const scale = 50 / action.referenceHeight;
        const keeper = name === "item", cx = col * 64 + (keeper ? 25 : 32);
        if (keeper) ctx.drawImage(plant, col * 64 + 24, 17, 42, 42);
        ctx.drawImage(source.canvas, cx - scale * anchorX, 58 - scale * anchorY - (pose === "air" ? 8 : 0), width * scale, height * scale);
      });
    }
    return Object.fromEntries(Object.entries(sheets).map(([name, ctx]) => [name, ctx.canvas.toDataURL().split(",")[1]]));
  }, { walk, action, lantern });
  const write = process.argv.includes("--write");
  if (write) await mkdir(folder, { recursive: true });
  for (const [name, base64] of Object.entries(sheets)) {
    const file = folder + "/" + name + ".png";
    const bytes = await sharp(Buffer.from(base64, "base64")).png({ compressionLevel: 9 }).toBuffer();
    if (write) await writeFile(file, bytes);
    else if (!bytes.equals(await readFile(file))) throw Error("Recheck " + file);
    console.log(name, bytes.length, write ? "written" : "verified");
  }
} finally {
  await browser.close();
}

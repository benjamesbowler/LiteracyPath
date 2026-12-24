import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { LANDING_IMAGE_WIDTHS } from "../src/data/landingImageWidths.js";
import { CHILD_BRAND } from "../src/data/childBrand.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const navigation = ["map", "books", "story", "arcade", "letters", "words", "sounds", "hollow"]
  .map(name => [name, `public/images/navigation/${name}-icon.webp`]);
navigation.push(["skills", "public/images/hollow/gear-trail-boots.webp"]);
await fs.mkdir(path.join(root, "public/images/navigation/ui"), { recursive: true });
await fs.mkdir(path.join(root, "public/images/brand"), { recursive: true });
for (const [name, source] of navigation) {
  await sharp(path.join(root, source))
    .resize({ width: 384, height: 384, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 85, effort: 6 })
    .toFile(path.join(root, `public/images/navigation/ui/${name}-icon.webp`));
}
for (const [name, width] of [["logo", 768], ["logomark", 192]]) {
  await sharp(path.join(root, `src/assets/${name}.png`))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 88, effort: 6 })
    .toFile(path.join(root, `src/assets/${name}.webp`));
}
// A padded delivery rendition of the existing owned logo; no invented art.
await sharp(path.join(root, "src/assets/logo.png"))
  .resize(1200, 630, { fit: "contain", background: "#ffffff" })
  .flatten({ background: "#ffffff" })
  .png({ compressionLevel: 9 })
  .toFile(path.join(root, "public/images/brand/literacy-guide-share.png"));
const landingDir = path.join(root, "src/assets/landing");
await fs.mkdir(landingDir, { recursive: true });
const worlds = ["meadow", "dino", "moonwood"];
const landingSources = {
  logo: [CHILD_BRAND.logoPath],
  tile: ["reading-library", "adventure-map", "arcade", "story-quests"].map(name => `/images/home-sage/${name}.webp`),
  emblem: worlds.map(name => `/images/pals/${name}-emblem.webp`),
  panorama: worlds.map(name => `/images/pals/${name}-panorama.webp`)
};
for (const [role, sources] of Object.entries(landingSources)) {
  for (const source of sources) {
    for (const width of LANDING_IMAGE_WIDTHS[role]) {
      const file = `${path.basename(source, ".webp")}-${width}.webp`;
      const rendition = sharp(path.join(root, "public", source))
        .resize({ width, withoutEnlargement: true, fastShrinkOnLoad: role !== "logo" });
      // Keep the small lettering in the approved wordmark crisp on Retina screens.
      if (role === "logo") rendition.sharpen();
      await rendition.webp({ quality: role === "logo" ? 94 : 88, effort: 6 })
        .toFile(path.join(landingDir, file));
    }
  }
}
console.log(`Built ${navigation.length} navigation, 2 brand, 1 sharing and homepage renditions from retained source artwork.`);

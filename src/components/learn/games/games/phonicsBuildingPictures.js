import { getChildWordAsset } from "../../../../data/childAssets.js";

// Context for Letter Garden and Blend and Build only. These scenes must never
// become assessment image choices or resolve to historical QA thumbnails.
// See source-art/arcade/cue-images/letter-garden/manifest.json.
const pictures = Object.freeze({
  brand: "/images/child-mode/reviewed/letter-garden/brand.webp",
  cars: "/images/child-mode/reviewed/letter-garden/cars.webp",
  damp: "/images/child-mode/reviewed/letter-garden/damp.webp",
  game: "/images/assessment/release-support/targets/game-cda051.webp",
  glow: "/images/child-mode/reviewed/arcade/glow.webp",
  hide: "/images/child-mode/reviewed/letter-garden/hide.webp",
  hike: "/images/child-mode/reviewed/letter-garden/hike.webp",
  hole: "/images/child-mode/reviewed/letter-garden/hole.webp",
  hope: "/images/assessment/release-support/targets/hope-495574.webp",
  print: "/images/assessment/release-support/targets/print-6d0d58.webp",
  rest: "/images/assessment/rhyming/variants/ap/nap-02.webp",
  sharp: "/images/child-mode/reviewed/letter-garden/sharp.webp",
  story: "/images/child-mode/reviewed/letter-garden/story.webp",
  strong: "/images/child-mode/reviewed/letter-garden/strong.webp",
});

export function buildingPicture(word) {
  return Object.hasOwn(pictures, word) ? { image: pictures[word] } : getChildWordAsset(word);
}

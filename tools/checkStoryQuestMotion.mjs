// Keep downloadable scene inserts optional, short, silent and complete.
import { spawnSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { storyQuests } from "../src/data/storyQuests.js";

const clips = new Set();
for (const book of storyQuests) {
  for (const scene of book.pages) {
    for (const item of [scene, ...(scene.play?.actions || [])]) {
      if (item.motion === undefined) continue;
      if (!/^[a-z]+$/.test(item.motion)) throw new Error("Invalid motion name on " + scene.id);
      clips.add(item.motion);
    }
  }
}

const files = readdirSync("public/story-motion");
for (const file of files) {
  if (!file.endsWith(".mp4") || !clips.has(file.slice(0, -4))) throw new Error("Unused motion file " + file);
}
for (const name of clips) {
  const file = "public/story-motion/" + name + ".mp4";
  const result = spawnSync("ffmpeg", [
    "-hide_banner", "-nostdin", "-xerror", "-i", file, "-f", "framemd5", "pipe:1"
  ], { encoding: "utf8" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr);
  const input = result.stderr.split("Stream mapping:")[0];
  const streams = input.split("\n").filter(line => line.includes("Stream #0:"));
  if (streams.length !== 1 || !streams[0].includes("Video: h264") || !streams[0].includes("1280x720")
    || !streams[0].includes("yuv420p") || !streams[0].includes("24 fps") || statSync(file).size > 1024 * 1024) {
    throw new Error(file + " must be a silent 24 fps H.264 insert within the scene budget");
  }
  const rows = result.stdout.split("\n").filter(row => row.startsWith("0,"));
  if (rows.length !== (name === "spill" ? 72 : 60) || new Set(rows.map(row => row.split(",").at(-1))).size <= 1) {
    throw new Error(file + " has a broken or static video track");
  }
}
console.log("Decoded " + clips.size + " Story Quest animations. Every file has a live scene and a single silent video track.");

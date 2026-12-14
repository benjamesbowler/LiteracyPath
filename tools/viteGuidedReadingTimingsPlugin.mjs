import { statSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Keep the full recording evidence in the authoring module and integrity tests.
// The reader only needs the text and path guards and the measured intervals.
export function guidedReadingTimingsPlugin() {
  return {
    name: "guided-reading-runtime-timings",
    apply: "build",
    async load(id) {
      if (!id.endsWith("/src/data/guidedReadingSentenceTimings.js")) return null;
      const source = pathToFileURL(id);
      // A rebuild in watch mode must see newly aligned recordings.
      source.searchParams.set("mtime", statSync(id).mtimeMs);
      const { GUIDED_READING_SENTENCE_TIMINGS } = await import(source.href);
      const data = JSON.stringify(GUIDED_READING_SENTENCE_TIMINGS, (key, value) =>
        key === "audioSha256" || key === "durationMs" ? undefined : value
      );
      return `export const GUIDED_READING_SENTENCE_TIMINGS = ${data};`;
    }
  };
}

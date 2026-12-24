// Classroom reports already use display names. Never use a roster ID as a
// filename fallback. Keep each part short enough for ZIP and filesystem limits.
export function reportNamePart(displayName, fallback, separator = "-") {
  const normalized = String(displayName || "").toLowerCase().normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, separator)
    .replace(/^[-_\p{M}]+|[-_]+$/gu, "");
  const encoder = new TextEncoder();
  let result = "";
  let bytes = 0;
  for (const character of normalized) {
    bytes += encoder.encode(character).length;
    if (bytes > 80) break;
    result += character;
  }
  return result.replace(/[-_]+$/, "") || fallback;
}

const imagePreloadCache = new Map();
const audioMetadataPreloadCache = new Map();
// Keep a short decoded picture window, not every activity from a long session.
const MAX_WARMED_IMAGES = 48;

function releasePreloadedImage(image) {
  // Detached pictures are collectible as soon as their cache entry is gone.
  // Mutating their img source here can retry a failed AVIF in WebKit.
  if (!image.parentNode) image.src = "";
}

function trimImages() {
  for (const [src, entry] of imagePreloadCache) {
    if (imagePreloadCache.size <= MAX_WARMED_IMAGES) break;
    if (!entry.settled) continue;
    imagePreloadCache.delete(src);
    releasePreloadedImage(entry.image);
  }
}

export function normalizeMediaUrl(src = "") {
  if (typeof src !== "string") return "";
  const normalized = src.trim();
  if (!normalized || normalized === "null" || normalized === "undefined") return "";
  return normalized;
}

export function preloadImage(src, { timeoutMs = 8000, priority = "auto", avifSrc = "", onAvifError } = {}) {
  const normalized = normalizeMediaUrl(src);
  if (!normalized || typeof Image === "undefined") {
    return Promise.resolve(false);
  }

  const cacheKey = avifSrc || normalized;
  if (imagePreloadCache.has(cacheKey)) {
    const entry = imagePreloadCache.get(cacheKey);
    imagePreloadCache.delete(cacheKey);
    imagePreloadCache.set(cacheKey, entry);
    if (priority === "high") entry.image.fetchPriority = "high";
    return entry.promise;
  }

  const image = new Image();
  image.decoding = "async";
  image.fetchPriority = priority;
  if (avifSrc) {
    // Let the same native picture selection as the reader choose one URL.
    const picture = document.createElement("picture");
    const source = document.createElement("source");
    source.type = "image/avif";
    source.srcset = avifSrc;
    picture.append(source, image);
  }
  const entry = { image, settled: false, promise: null };
  imagePreloadCache.set(cacheKey, entry);
  entry.promise = new Promise(resolve => {
    let timer;
    const finish = ok => {
      if (entry.settled) return;
      entry.settled = true;
      clearTimeout(timer);
      image.onload = null;
      image.onerror = null;
      if (!ok) {
        if (imagePreloadCache.get(cacheKey) === entry) imagePreloadCache.delete(cacheKey);
        releasePreloadedImage(image);
      }
      resolve(ok);
      trimImages();
    };
    image.onload = () => {
      // Decode ahead of the next tap; keep the loaded image usable on browsers
      // that reject decode() after a successful onload.
      if (typeof image.decode === "function") {
        Promise.resolve().then(() => image.decode()).then(() => finish(true), () => finish(true));
      } else finish(true);
    };
    image.onerror = () => {
      const failedAvif = avifSrc && image.currentSrc !== image.src;
      finish(false);
      if (failedAvif) onAvifError?.();
    };
    timer = setTimeout(() => finish(false), timeoutMs);
    try { image.src = normalized; } catch { finish(false); }
  });
  trimImages();
  return entry.promise;
}

export function preloadAudioMetadata(src) {
  const normalized = normalizeMediaUrl(src);
  if (!normalized || typeof Audio === "undefined") {
    return Promise.resolve(false);
  }

  if (audioMetadataPreloadCache.has(normalized)) {
    return audioMetadataPreloadCache.get(normalized);
  }

  const promise = new Promise(resolve => {
    const audio = new Audio();
    let settled = false;
    let timeoutId = null;

    const finish = result => {
      if (settled) return;
      settled = true;
      if (timeoutId && typeof window !== "undefined") window.clearTimeout(timeoutId);
      audio.onloadedmetadata = null;
      audio.onerror = null;
      audio.src = "";
      resolve(result);
    };

    audio.preload = "metadata";
    audio.onloadedmetadata = () => finish(true);
    audio.onerror = () => finish(false);
    if (typeof window !== "undefined") {
      timeoutId = window.setTimeout(() => finish(false), 8000);
    }
    audio.src = normalized;

    try {
      audio.load();
    } catch {
      finish(false);
    }
  });

  audioMetadataPreloadCache.set(normalized, promise);
  return promise;
}

export function preloadMediaSet({ images = [], audio = [] } = {}) {
  const imageUrls = Array.from(new Set(images.map(normalizeMediaUrl).filter(Boolean)));
  const audioUrls = Array.from(new Set(audio.map(normalizeMediaUrl).filter(Boolean)));

  const tasks = [
    ...imageUrls.map(preloadImage),
    ...audioUrls.map(preloadAudioMetadata)
  ];

  if (!tasks.length) return Promise.resolve([]);
  return Promise.allSettled(tasks);
}

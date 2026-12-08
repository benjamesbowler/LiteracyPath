// The bookshelf, Home and navigation share a single spoken prompt. Invalidate
// its callbacks before pausing: a late play() rejection must never restart it.
let activePrompt = null;

export function stopStudentPrompt() {
  const previous = activePrompt;
  activePrompt = null;
  previous?.audio?.pause?.();
}

export function playStudentPromptClips(paths, browserWindow = globalThis.window) {
  stopStudentPrompt();
  const queue = paths.filter(Boolean);
  if (!queue.length || !browserWindow?.Audio) return false;

  const prompt = { audio: null };
  activePrompt = prompt;
  let index = 0;
  function playNext() {
    if (activePrompt !== prompt) return;
    if (index >= queue.length) {
      activePrompt = null;
      return;
    }
    const path = queue[index++];
    const clipNumber = index;
    try {
      // Reuse the element activated by the tap for subsequent clips on iPad.
      const audio = prompt.audio || new browserWindow.Audio(path);
      if (prompt.audio) audio.src = path;
      prompt.audio = audio;
      const advance = () => {
        if (activePrompt !== prompt || index !== clipNumber) return;
        audio.removeEventListener?.("ended", advance);
        audio.removeEventListener?.("error", advance);
        playNext();
      };
      audio.addEventListener("ended", advance, { once: true });
      audio.addEventListener("error", advance, { once: true });
      audio.play()?.catch?.(advance);
    } catch {
      playNext();
    }
  }

  playNext();
  return true;
}

import { test, expect } from '@playwright/test';

test('Bouncy keeps two attached grips and two feet in all shared directions and recovery frames', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/preview/game-overlay.html?game=tower-tumble&difficulty=easy&sound=0&music=0');
  await expect(page.locator('.tower-tumble')).toBeVisible({ timeout: 60_000 });
  const result = await page.evaluate(async () => {
    const { preloadPhysicalPalArt, physicalPalFrame, drawPhysicalPalArt } = await import('/src/components/learn/games/shared/physicalPalArt.js');
    const { createRegisteredPalArtBank } = await import('/src/components/learn/games/shared/registeredPalArt.js');
    const { wordClimbRecoveryAtlases } = await import('/src/components/learn/games/games/wordClimbRecoveryArt.js');
    const sheet = await preloadPhysicalPalArt('meadow');
    const bank = createRegisteredPalArtBank(wordClimbRecoveryAtlases('bouncy'));
    const [, recovery] = await bank.preload();
    const pixels = image => image.getContext('2d').getImageData(0, 0, image.width, image.height).data;
    const source = pixels(sheet), retained = pixels(recovery);
    const same = source.every((value, index) => value === retained[index]);
    bank.dispose();

    // Inspect actual frame draws at the atlas scale, including the mirrored
    // left view. Count solid brown hoof interiors below the face. Avoid
    // counting the tiny ink contours, wool shadows and antialiased edges.
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 420;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    function countHooves(data) {
      const mask = new Uint8Array(canvas.width * canvas.height);
      for (let p = 180 * canvas.width; p < mask.length; ++p) {
        const offset = 4 * p, r = data[offset], g = data[offset + 1], b = data[offset + 2];
        if (data[offset + 3] > 190 && r > 41 && r < 170 && g > 20 && g < 122 &&
            b < 81 && g > b + 4 && r > g * 1.2) mask[p] = 1;
      }
      // Check that the fleece, both forehooves and both boots remain a
      // single silhouette. An isolated hand still counts as brown pixels.
      const joined = new Uint8Array(mask.length);
      const body = 244 * canvas.width + 240;
      const pending = [body];
      while (pending.length) {
        const k = pending.pop();
        if (joined[k] || !(data[k * 4 + 3] > 128)) continue;
        joined[k] = 1;
        pending.push(k - 1, k + 1, k - canvas.width, k + canvas.width);
      }
      let count = 0;
      for (let p = 0; p < mask.length; ++p) {
        if (!mask[p]) continue;
        const stack = [p];
        let area = 0;
        while (stack.length) {
          const k = stack.pop();
          if (!mask[k]) continue;
          if (!joined[k]) return -1;
          mask[k] = 0;
          area++;
          stack.push(k - 1, k + 1, k - canvas.width, k + canvas.width);
        }
        if (area >= 100) count++;
      }
      return count;
    }

    const frames = [];
    for (const direction of ['front', 'back', 'left', 'right']) {
      for (const [moving, time] of [[false, 0], [true, 0], [true, .14]]) {
        const options = { world: 'meadow', moving, time, direction, x: 240, y: 390 };
        const selection = physicalPalFrame(options.world, time, moving, options);
        const unit = selection.atlas.pixelsPerUnit;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawPhysicalPalArt(ctx, { ...options, height: 2.2 * unit });
        const data = pixels(canvas);
        const grips = [selection.leftHand, selection.rightHand].map(([x, y]) => {
          const column = Math.round(options.x + x * unit), row = Math.round(options.y - y * unit);
          const offset = 4 * (row * canvas.width + column);
          const [r, g, b, a] = data.slice(offset, offset + 4);
          return a > 240 && r > 40 && r < 180 && r > g && g > b;
        });
        frames.push({ index: selection.index, grips, hooves: countHooves(data) });
      }
    }
    return { same, frames };
  });
  expect(result.same).toBe(true);
  expect(result.frames.map(f => f.index).sort((a, b) => a - b)).toEqual(Array.from({ length: 12 }, (_, i) => i));
  expect(result.frames.filter(f => f.hooves !== 4 || !f.grips.every(Boolean))).toEqual([]);
});

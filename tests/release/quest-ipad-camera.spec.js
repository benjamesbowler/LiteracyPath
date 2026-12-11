import { expect, test } from "@playwright/test";

test.skip(({ browserName, hasTouch }) => browserName !== "webkit" || !hasTouch, "Run on the iPad WebKit workflow projects.");

const preview = "/preview/quest.html?sound=0&creature=showcase&adapt=0&view=world&stop=s6&done=5&display=pixel";
async function openTrail(page) {
  await page.goto(preview);
  await page.getByRole("button", { name: "Let's go", exact: true }).tap();
  await page.waitForFunction(() => window.__questPixelRuntime?.getLayoutSnapshot()?.player);
}

for (const fps of [30, 60, 120]) {
  test(`Quest camera and touch destination at ${fps} simulated fps on iPad WebKit`, async ({ page }, info) => {
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await openTrail(page);
    const point = await page.evaluate(() => {
      const rt = window.__questPixelRuntime;
      const { player, camera } = rt.getLayoutSnapshot();
      const rect = rt.game.canvas.getBoundingClientRect();
      return {
        x: rect.x + (player.x - camera.left) / (camera.right - camera.left) * rect.width,
        y: rect.y + (player.y - 80 - camera.top) / (camera.bottom - camera.top) * rect.height,
        startY: player.y
      };
    });
    await page.touchscreen.tap(point.x, point.y);
    const walk = await page.evaluate(hz => {
      const rt = window.__questPixelRuntime;
      const game = rt.game;
      game.loop.sleep();
      const scene = game.scene.getScenes(true)[0];
      const dt = 1000 / hz;
      let now = game.loop.now;
      const step = () => game.step(now += dt, dt);
      // Input is queued until the next scene update on some WebKit versions.
      step();
      const target = scene.pointerTarget && { ...scene.pointerTarget };
      for (let i = 0; i < hz * 3; ++i) step();
      const { player, camera } = rt.getLayoutSnapshot();
      const moving = Math.hypot(scene.player.body.velocity.x, scene.player.body.velocity.y);

      // Exercise the actual Quest camera after a controlled walk and stop.
      // Stay well inside the world bounds so the clamp cannot hide camera lag.
      const cam = scene.cameras.main;
      const focus = scene.cameraFocus;
      const start = 320;
      focus.x = start;
      cam.setScroll(start - cam.width * cam.originX, cam.scrollY);
      const frame = () => { cam.update(now += dt, dt); cam.preRender(); };
      for (let i = 1; i <= hz / 2; ++i) {
        focus.x = start + 36 * i / (hz / 2);
        frame();
      }
      const gap = () => focus.x - (cam.scrollX + cam.width * cam.originX);
      const gapAtStop = gap();
      for (let i = 0; i < hz / 10; ++i) frame();
      const fractionClosed = 1 - gap() / gapAtStop;
      return { target, player, camera, moving, gapAtStop, fractionClosed };
    }, fps);
    expect(walk.target).toBeTruthy();
    expect(walk.player.y).toBeLessThan(point.startY - 40);
    expect(Math.abs(walk.player.y - walk.target.y)).toBeLessThan(9);
    expect(walk.moving).toBeLessThan(1);
    expect(walk.player.x).toBeGreaterThan(walk.camera.left);
    expect(walk.player.x).toBeLessThan(walk.camera.right);
    expect(walk.player.y).toBeGreaterThan(walk.camera.top);
    expect(walk.player.y).toBeLessThan(walk.camera.bottom);
    expect(walk.gapAtStop).toBeGreaterThan(1);
    // 0.14 is the authored amount per 60 fps frame. Six reference frames are 100 ms.
    expect(walk.fractionClosed).toBeCloseTo(1 - 0.86 ** 6, 4);
    expect(errors).toEqual([]);
    await info.attach("quest-ipad-camera", { body: JSON.stringify({ simulatedFps: fps, ...walk }), contentType: "application/json" });
  });
}

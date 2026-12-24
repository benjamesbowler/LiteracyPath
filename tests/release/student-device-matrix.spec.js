import { expect, test } from "@playwright/test";
import { showStoryQuestCard, showStoryQuestReaderPane } from "./helpers/storyQuestShelf.js";
import { expectPagedChoices } from "./helpers/childPagedChoices.js";

import { CHILD_SURFACE_ROUTES } from "../../src/policy/childSurfaceRules.js";
import { LETTER_PRACTICE_VERSION, LETTER_PRACTICE_ROUND_COUNT } from "../../src/policy/letterPractice.js";
import {
  STUDENT_DEVICE_PROFILES,
  STUDENT_FULLSCREEN_DEVICE_IDS,
  STUDENT_MINIMUM_TARGET_PX,
  STUDENT_SOFTWARE_KEYBOARD_VIEWPORTS
} from "../../src/policy/studentDeviceMatrix.js";
import { expectRequiredImageReady, expectVisibleImagesReady } from "./support/visualReadiness.js";
import { CYCLE_ACTIVITY_REVISION, CYCLE_PRACTICE_VERSION } from "../../src/policy/cyclePracticePolicy.js";
import { cycleStorageKey } from "../../src/components/cycle-practice/cyclePracticeState.js";

const INTERACTIVE_SELECTOR = [
  "button:not([disabled])",
  "a[href]",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "summary",
  '[role="button"]:not([aria-disabled="true"])',
  '[tabindex]:not([tabindex="-1"])'
].join(",");

const COMPACT_RECOMMENDATION_SURFACES = Object.freeze({
  "student-home": "student-home",
  phonics: null,
  arcade: "arcade",
  "adventure-map": "adventure-map",
  "reading-library": "guided-reading"
});

async function expectNoHorizontalOverflow(page, state) {
  await expect.poll(() => page.evaluate(() => ({
    document: document.documentElement.scrollWidth - window.innerWidth,
    body: document.body.scrollWidth - window.innerWidth
  })), `${state} must not overflow horizontally`).toEqual({ document: 0, body: 0 });
}

function visibleControls(root) {
  // Playwright's visibility filter uses the same predicate as isVisible().
  // It includes offscreen/transparent controls, which still need size and
  // scroll-path checks, without one browser round trip per catalogue card.
  return root.locator(INTERACTIVE_SELECTOR).filter({ visible: true });
}

async function readMinimumTargetFailures(root) {
  // Freeze the actual nodes and measure the complete collection in one page
  // evaluation. Async canvas tabindex changes cannot shift nth() identities
  // between size and reachability reads, and no offscreen card is omitted.
  return visibleControls(root).evaluateAll((controls, minimumTargetPx) => {
    const rootStyle = getComputedStyle(document.documentElement);
    const bodyStyle = getComputedStyle(document.body);
    const documentScrollsX = document.documentElement.scrollWidth > window.innerWidth + 1
      && !["hidden", "clip"].includes(rootStyle.overflowX)
      && !["hidden", "clip"].includes(bodyStyle.overflowX);
    const documentScrollsY = document.documentElement.scrollHeight > window.innerHeight + 1
      && !["hidden", "clip"].includes(rootStyle.overflowY)
      && !["hidden", "clip"].includes(bodyStyle.overflowY);
    const scrollingAncestors = new Map();
    const failures = [];
    controls.forEach((element, index) => {
      const rect = element.getBoundingClientRect();
      const fullyInViewport = rect.left >= -1
        && rect.top >= -1
        && rect.right <= window.innerWidth + 1
        && rect.bottom <= window.innerHeight + 1;
      let reachable = fullyInViewport || documentScrollsX || documentScrollsY;
      let ancestor = element.parentElement;
      while (!reachable && ancestor) {
        if (!scrollingAncestors.has(ancestor)) {
          const style = getComputedStyle(ancestor);
          const scrollsX = ancestor.scrollWidth > ancestor.clientWidth + 1
            && ["auto", "scroll"].includes(style.overflowX);
          const scrollsY = ancestor.scrollHeight > ancestor.clientHeight + 1
            && ["auto", "scroll"].includes(style.overflowY);
          scrollingAncestors.set(ancestor, scrollsX || scrollsY);
        }
        reachable = scrollingAncestors.get(ancestor);
        ancestor = ancestor.parentElement;
      }
      const name = () => element.getAttribute("aria-label") || (element.innerText || "").trim();
      if (rect.width < minimumTargetPx || rect.height < minimumTargetPx) {
        failures.push({
          problem: "target", index, name: name(), width: rect.width, height: rect.height
        });
      }
      if (!reachable) {
        failures.push({
          problem: "clipped", index, name: name(),
          left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom
        });
      }
    });
    return { count: controls.length, failures };
  }, STUDENT_MINIMUM_TARGET_PX);
}

async function expectMinimumTargets(root, state) {
  const { count, failures } = await readMinimumTargetFailures(root);
  expect(count, `${state} must expose an enabled control`).toBeGreaterThan(0);
  expect(
    failures,
    `${state} has controls below ${STUDENT_MINIMUM_TARGET_PX}px or clipped without a scroll path`
  ).toEqual([]);
}

async function expectKeyboardState(page, root, state) {
  // Keep this exact identity while keyboard readiness may change tabindex.
  const control = await visibleControls(root).first().elementHandle();
  await page.keyboard.press("Tab");
  await control.focus();
  const focus = await control.evaluate(element => {
    const style = getComputedStyle(element);
    return {
      insideSurface: Boolean(element.closest("[data-child-surface]")),
      focusVisible: element.matches(":focus-visible"),
      outlineStyle: style.outlineStyle,
      outlineWidth: Number.parseFloat(style.outlineWidth) || 0
    };
  });
  expect(focus.insideSurface, `${state} focus stays inside the child surface`).toBe(true);
  expect(focus.focusVisible, `${state} exposes keyboard focus`).toBe(true);
  expect(focus.outlineStyle, `${state} uses a visible outline`).not.toBe("none");
  expect(focus.outlineWidth, `${state} focus outline is at least 3px`).toBeGreaterThanOrEqual(3);
}

async function expectHomeDoorLabels(surface, state) {
  const chooser = surface.getByRole("button", { name: "Choose a place", exact: true });
  const compact = await chooser.isVisible();
  if (compact) {
    await expect(chooser).toBeInViewport({ ratio: 1 });
    await chooser.click();
  }
  const cards = surface.locator(".kg-home-door");
  const titles = surface.locator(".kg-home-door .kg-card-title");
  const next = surface.getByRole("navigation", { name: "Places pages" }).getByRole("button", { name: "Next" });
  const seen = [];
  const failures = [];
  do {
    for (let index = 0; index < await cards.count(); index += 1) {
      const card = cards.nth(index);
      const title = titles.nth(index);
      const [cardBox, titleBox, visible, text, id] = await Promise.all([
        card.boundingBox(), title.boundingBox(), title.isVisible(), title.innerText(), card.getAttribute("data-rail-destination")
      ]);
      const contained = Boolean(cardBox && titleBox)
        && titleBox.x >= cardBox.x - 1
        && titleBox.y >= cardBox.y - 1
        && titleBox.x + titleBox.width <= cardBox.x + cardBox.width + 1
        && titleBox.y + titleBox.height <= cardBox.y + cardBox.height + 1;
      if (!visible || !contained || !titleBox?.width || !titleBox?.height) {
        failures.push({ index, text, visible, contained, cardBox, titleBox });
      }
      await expect(card).toBeInViewport({ ratio: 1 });
      seen.push(id);
    }
    await expectMinimumTargets(surface, `${state} visible picture menu`);
    if (!compact || await next.isDisabled()) break;
    await expect(next).toBeInViewport({ ratio: 1 });
    await next.click();
  } while (seen.length < 8);
  expect(seen).toEqual(["map", "books", "stories", "arcade", "phonics", "words", "sounds", "skills"]);
  expect(failures, `${state} keeps every destination name visibly inside its card`).toEqual([]);
  if (compact) await surface.getByRole("button", { name: "Back to today" }).click();
}

async function expectPrimaryMapDestinationLabel(surface, state) {
  const label = surface.locator(".kg-map-card--next .kg-map-card-text strong");
  await expect(label, `${state} exposes the next destination name`).toBeVisible();
  const geometry = await label.evaluate(element => ({
    text: element.textContent.trim(),
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth
  }));
  expect(geometry.text, `${state} names the next destination`).not.toBe("");
  expect(
    geometry.scrollWidth,
    `${state} keeps the full next destination name visible`
  ).toBeLessThanOrEqual(geometry.clientWidth + 1);
}

async function readTabletMapDestinationLabelFailures(surface) {
  const labels = surface.locator(".kg-map-card .kg-map-card-text strong");
  return labels.evaluateAll(nodes => nodes.flatMap((label, labelIndex) => {
    const card = label.closest(".kg-map-card");
    const labelRect = label.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const toBox = box => ({
      left: box.left,
      top: box.top,
      right: box.right,
      bottom: box.bottom
    });
    const labelBox = toBox(labelRect);
    const cardBox = toBox(cardRect);
    const range = document.createRange();
    range.selectNodeContents(label);
    const textBoxes = [...range.getClientRects()]
      .filter(box => box.width >= 1 && box.height >= 1)
      .map(toBox);
    const contains = (container, box) => box.left >= container.left - 1
      && box.top >= container.top - 1
      && box.right <= container.right + 1
      && box.bottom <= container.bottom + 1;
    const complete = label.scrollWidth <= label.clientWidth + 1
      && label.scrollHeight <= label.clientHeight + 1
      && textBoxes.length > 0
      && textBoxes.every(box => contains(labelBox, box) && contains(cardBox, box));
    return complete
      ? []
      : [{
          labelIndex,
          text: label.textContent.trim(),
          label: {
            ...labelBox,
            clientWidth: label.clientWidth,
            scrollWidth: label.scrollWidth,
            clientHeight: label.clientHeight,
            scrollHeight: label.scrollHeight
          },
          card: cardBox,
          textBoxes
        }];
  }));
}

async function expectTabletMapDestinationLabels(surface, state) {
  const labels = surface.locator(".kg-map-card .kg-map-card-text strong");
  await expect(labels, `${state} promotes one current route`).toHaveCount(1);
  await expect(labels).toHaveText(["Carry on · Farm Gate"]);
  await expect(surface.locator(".kg-atlas-stop-name")).toHaveText(["Farm Gate"]);
  const failures = await readTabletMapDestinationLabelFailures(surface);
  expect(
    failures,
    `${state} keeps every route name complete inside its map card: ${JSON.stringify(failures)}`
  ).toEqual([]);
}

async function expectOpenAlphabetClear(surface, state) {
  const cards = surface.getByRole("group", { name: "All 26 letters" }).locator("button");
  const letters = await expectPagedChoices(surface, cards, { pagerLabel: "Letter pages", expectedCount: 26 });
  expect(letters.map(label => label.slice(7, 8)).join(""), `${state} offers the complete alphabet`).toBe("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
}

async function headingTextFragmentFailures(surface) {
  return surface.locator("[data-child-title]").evaluateAll(headings => (
    headings.flatMap((heading, headingIndex) => {
      const style = getComputedStyle(heading);
      const headingRect = heading.getBoundingClientRect();
      if (
        style.display === "none"
        || style.visibility === "hidden"
        || headingRect.width < 1
        || headingRect.height < 1
      ) return [];
      const headingBox = {
        left: headingRect.left,
        top: headingRect.top,
        right: headingRect.right,
        bottom: headingRect.bottom,
        clientWidth: heading.clientWidth,
        scrollWidth: heading.scrollWidth,
        clientHeight: heading.clientHeight,
        scrollHeight: heading.scrollHeight
      };
      const range = document.createRange();
      range.selectNodeContents(heading);
      const textBoxes = [...range.getClientRects()]
        .filter(box => box.width >= 1 && box.height >= 1)
        .map(box => ({
          left: box.left,
          top: box.top,
          right: box.right,
          bottom: box.bottom,
          height: box.height
        }));
      // Range boxes include the font's reserved ascent/descent, which can sit
      // outside a healthy CSS line box. Map Canvas's actual glyph ink into the
      // rendered Range geometry so normal font reserve passes while even a
      // small amount of truly clipped letterform ink fails.
      const context = document.createElement("canvas").getContext("2d");
      context.font = style.font;
      const metrics = context.measureText(heading.textContent.trim());
      const fontMetricHeight = metrics.fontBoundingBoxAscent
        + metrics.fontBoundingBoxDescent;
      const metricsValid = [
        metrics.fontBoundingBoxAscent,
        metrics.fontBoundingBoxDescent,
        metrics.actualBoundingBoxAscent,
        metrics.actualBoundingBoxDescent
      ].every(Number.isFinite) && fontMetricHeight > 0;
      const inkBoxes = metricsValid
        ? textBoxes.map(box => {
            const scaleY = box.height / fontMetricHeight;
            const baseline = box.top + (metrics.fontBoundingBoxAscent * scaleY);
            return {
              left: box.left,
              top: baseline - (metrics.actualBoundingBoxAscent * scaleY),
              right: box.right,
              bottom: baseline + (metrics.actualBoundingBoxDescent * scaleY)
            };
          })
        : [];
      const pixelTolerance = 1;
      // Glyph ink is allowed to paint beyond a CSS line box when overflow is
      // visible. Linux's Press Start 2P metrics do exactly that without losing
      // a pixel. Judge vertical visibility against the boxes that can actually
      // clip the paint (plus the viewport), not the heading's own line box.
      const verticalClipBoxes = [];
      let clippingAncestor = heading;
      while (clippingAncestor) {
        const clippingStyle = getComputedStyle(clippingAncestor);
        if (["auto", "clip", "hidden", "scroll"].includes(clippingStyle.overflowY)) {
          const clippingRect = clippingAncestor.getBoundingClientRect();
          // Overflow clips at the padding edge. getBoundingClientRect() is the
          // outer border box, so using it directly can miss a few hidden glyph
          // pixels on bordered containers such as the Arcade header. Client
          // metrics are untransformed layout pixels, so map them into the same
          // rendered coordinate space as Range and bounding-client rectangles.
          const measuredScaleY = clippingAncestor.offsetHeight > 0
            ? clippingRect.height / clippingAncestor.offsetHeight
            : 1;
          const scaleY = Number.isFinite(measuredScaleY) && measuredScaleY > 0
            ? measuredScaleY
            : 1;
          const clippingTop = clippingRect.top + (clippingAncestor.clientTop * scaleY);
          verticalClipBoxes.push({
            element: clippingAncestor === heading
              ? "heading"
              : clippingAncestor.className || clippingAncestor.tagName.toLowerCase(),
            top: clippingTop,
            bottom: clippingTop + (clippingAncestor.clientHeight * scaleY)
          });
        }
        clippingAncestor = clippingAncestor.parentElement;
      }
      verticalClipBoxes.push({ element: "viewport", top: 0, bottom: window.innerHeight });
      const horizontallyContained = box => (
        box.left >= headingBox.left - 1
        && box.right <= headingBox.right + 1
      );
      const verticallyContained = box => verticalClipBoxes.every(clipBox => (
        box.top >= clipBox.top - pixelTolerance
        && box.bottom <= clipBox.bottom + pixelTolerance
      ));
      const contentFits = heading.scrollWidth <= heading.clientWidth + pixelTolerance;
      return heading.textContent.trim()
        && textBoxes.length > 0
        && metricsValid
        && textBoxes.every(horizontallyContained)
        && inkBoxes.every(verticallyContained)
        && contentFits
        ? []
        : [{
            headingIndex,
            text: heading.textContent.trim(),
            heading: headingBox,
            textBoxes,
            inkBoxes,
            verticalClipBoxes,
            metricsValid,
            pixelTolerance
          }];
    })
  ));
}

async function expectHeadingTextFragmentsContained(surface, state) {
  const failures = await headingTextFragmentFailures(surface);
  expect(
    failures,
    `${state} keeps every visible heading text fragment inside its title box: ${JSON.stringify(failures)}`
  ).toEqual([]);
}

async function expectArcadeTitleContained(surface, state) {
  const geometry = await surface.evaluate(element => {
    const title = element.querySelector("[data-child-title]");
    const scrollbody = element.querySelector(".lg-arcade-scrollbody");
    const titleBox = title?.getBoundingClientRect();
    const scrollBox = scrollbody?.getBoundingClientRect();
    return {
      hasParts: Boolean(titleBox && scrollBox),
      title: title?.textContent.trim() || "",
      titleTop: titleBox?.top || 0,
      titleBottom: titleBox?.bottom || 0,
      scrollTop: scrollBox?.top || 0,
      scrollBottom: scrollBox?.bottom || 0
    };
  });
  expect(geometry.hasParts, `${state} exposes its title and internal pane`).toBe(true);
  expect(geometry.title, `${state} keeps a route title`).not.toBe("");
  expect(
    geometry.titleTop,
    `${state} keeps the full route title below the pane's top edge after focus`
  ).toBeGreaterThanOrEqual(geometry.scrollTop - 1);
  expect(
    geometry.titleBottom,
    `${state} keeps the full route title above the pane's bottom edge after focus`
  ).toBeLessThanOrEqual(geometry.scrollBottom + 1);
}

async function expectCompactArcadeGalleryClear(surface) {
  const cards = surface.locator(".lg-game-tile");
  await expectPagedChoices(surface, cards, { pagerLabel: "Game pages", expectedCount: 27, key: "data-game-id", titleSelector: ".lg-game-tile-name" });
}

async function expectPrimaryActionInInitialPane(surface, state) {
  const geometry = await surface.evaluate(element => {
    const toBox = node => {
      if (!node) return null;
      const style = getComputedStyle(node);
      const rect = node.getBoundingClientRect();
      if (style.display === "none" || style.visibility === "hidden" || rect.width < 1 || rect.height < 1) {
        return null;
      }
      return {
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom
      };
    };
    const primaryRegion = element.querySelector("[data-child-primary]");
    const primaryNode = primaryRegion?.matches(".phonics-letter-grid") ? primaryRegion.querySelector("button") : primaryRegion;
    const cueNode = primaryNode?.querySelector("[data-child-emphasis-cue]")
      || (primaryNode?.matches("[data-child-emphasis-cue]") ? primaryNode : null);
    const main = element.closest(".kg-main") || document.querySelector(".kg-main");
    const tabbar = document.querySelector(".kg-tabbar");
    const primary = toBox(primaryNode);
    const cue = toBox(cueNode);
    const mainBox = toBox(main);
    const tabbarBox = toBox(tabbar);
    const usable = {
      left: Math.max(0, mainBox?.left ?? 0),
      top: Math.max(0, mainBox?.top ?? 0),
      right: Math.min(window.innerWidth, mainBox?.right ?? window.innerWidth),
      bottom: Math.min(
        window.innerHeight,
        mainBox?.bottom ?? window.innerHeight,
        tabbarBox?.top ?? window.innerHeight
      )
    };
    const contained = box => Boolean(box && usable)
      && box.left >= usable.left - 1
      && box.top >= usable.top - 1
      && box.right <= usable.right + 1
      && box.bottom <= usable.bottom + 1;
    return {
      primary,
      cue,
      usable,
      primaryContained: contained(primary),
      cueContained: cue ? contained(cue) : true
    };
  });
  expect(
    geometry.primaryContained,
    `${state} keeps its complete primary learning action in the initial usable pane: ${JSON.stringify(geometry)}`
  ).toBe(true);
  expect(
    geometry.cueContained,
    `${state} keeps its complete primary action cue in the initial usable pane: ${JSON.stringify(geometry)}`
  ).toBe(true);
}

async function expectVisibleRecommendationReasons(surface, state, expectedSurface) {
  const settings = expectedSurface === "arcade" ? surface.getByRole("button", { name: "Game settings", exact: true }) : null;
  if (settings) {
    await settings.click();
    await surface.getByText("Why this game?", { exact: true }).click();
  }
  const reasons = surface.locator('[data-recommendation-explanation="child"]');
  if (expectedSurface) {
    await expect(
      reasons,
      `${state} renders its governed child recommendation reason`
    ).toHaveCount(1);
    await expect(reasons).toHaveAttribute("data-recommendation-surface", expectedSurface);
  }
  const failures = [];
  for (let index = 0; index < await reasons.count(); index += 1) {
    const reason = reasons.nth(index);
    const box = await reason.boundingBox();
    if (expectedSurface === "phonics-letter" && box?.width <= 1 || expectedSurface === "guided-reading" && !await reason.isVisible()) {
      // On short screens the existing recorded replay discloses the reason;
      // child-next-actions exercises the actual recorded playback path.
      const replay = surface.getByRole("button", { name: expectedSurface === "phonics-letter" ? "Hear why this letter" : "Hear this", exact: true }).first();
      await expect(replay).toBeInViewport({ ratio: 0.999 });
      expect((await replay.boundingBox()).height).toBeGreaterThanOrEqual(STUDENT_MINIMUM_TARGET_PX);
      continue;
    }
    const result = await reason.evaluate(element => {
      const style = getComputedStyle(element);
      const parent = element.parentElement || element;
      const parentStyle = getComputedStyle(parent);
      const parentBox = parent.getBoundingClientRect();
      const main = element.closest(".kg-main") || document.querySelector(".kg-main");
      const mainBox = main?.getBoundingClientRect();
      const tabbarBox = document.querySelector(".kg-tabbar")?.getBoundingClientRect();
      const usable = {
        left: Math.max(0, mainBox?.left ?? 0),
        top: Math.max(0, mainBox?.top ?? 0),
        right: Math.min(window.innerWidth, mainBox?.right ?? window.innerWidth),
        bottom: Math.min(
          window.innerHeight,
          mainBox?.bottom ?? window.innerHeight,
          tabbarBox?.top ?? window.innerHeight
        )
      };
      const range = document.createRange();
      range.selectNodeContents(element);
      const textBoxes = [...range.getClientRects()].map(rect => ({
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom
      }));
      const contains = (container, box, tolerance = 1) => (
        box.left >= container.left - tolerance
        && box.top >= container.top - tolerance
        && box.right <= container.right + tolerance
        && box.bottom <= container.bottom + tolerance
      );
      return {
        text: element.textContent.trim(),
        visible: style.display !== "none"
          && style.visibility !== "hidden"
          && Number.parseFloat(style.opacity || "1") > 0
          && parentStyle.display !== "none"
          && parentStyle.visibility !== "hidden"
          && parentBox.width >= 1
          && parentBox.height >= 1
          && textBoxes.length > 0,
        parent: {
          left: parentBox.left,
          top: parentBox.top,
          right: parentBox.right,
          bottom: parentBox.bottom
        },
        usable,
        textBoxes,
        // Font ascent can extend a line box fractionally beyond the inline
        // parent's reported box. Two CSS pixels tolerates that raster detail,
        // while the initial-pane boundary keeps the stricter one-pixel guard.
        fullyInsideParent: textBoxes.every(box => contains(parentBox, box, 2)),
        fullyInsideInitialPane: textBoxes.every(box => contains(usable, box)),
        unoccluded: textBoxes.every(box => {
          const hit = document.elementFromPoint(
            box.left + (box.right - box.left) / 2,
            box.top + (box.bottom - box.top) / 2
          );
          return Boolean(hit)
            && (hit === element || element.contains(hit) || hit.contains(element));
        })
      };
    });
    if (
      !result.text
      || !result.visible
      || !result.fullyInsideParent
      || !result.fullyInsideInitialPane
      || !result.unoccluded
    ) {
      failures.push({ index, ...result });
    }
  }
  expect(
    failures,
    `${state} keeps every disclosed child recommendation reason fully visible: ${JSON.stringify(failures)}`
  ).toEqual([]);
  if (settings) {
    await surface.getByRole("button", { name: "Close settings", exact: true }).click();
    // The dialog restores its trigger on the next animation frame. Finish that
    // user-visible transition before the next check moves keyboard focus.
    await expect(settings, `${state} restores focus after closing settings`).toBeFocused();
  }
}

async function expectCompactHollowOverlaysSeparated(surface, state) {
  await expect(surface.locator(".hollow-doorways button"), state).toHaveCount(3);
  await expect(surface.locator(".hollow-spot, .hollow-world-button, .hollow-tabs"), state).toHaveCount(0);
  const geometry = await surface.evaluate(element => {
    const box = selector => element.querySelector(selector).getBoundingClientRect();
    const instruction = box("[data-child-instruction]");
    const primary = box("[data-child-primary]");
    const choices = box(".hollow-doorways");
    const overlap = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
    return { overlap: overlap(instruction, primary) || overlap(primary, choices),
      contained: [primary, choices].every(rect => rect.left >= 0 && rect.right <= innerWidth + 1 && rect.top >= 0 && rect.bottom <= innerHeight + 1) };
  });
  expect(geometry, `${state} keeps the task and three choices visible and separate`).toEqual({ overlap: false, contained: true });
}

async function expectLibraryHeaderControlsClear(surface, state) {
  const geometry = await surface.evaluate(element => {
    const controls = [...element.querySelectorAll(".kg-books-head button")]
      .filter(control => {
        const style = getComputedStyle(control);
        const box = control.getBoundingClientRect();
        return style.display !== "none"
          && style.visibility !== "hidden"
          && box.width >= 1
          && box.height >= 1;
      });
    const toBox = node => {
      const box = node.getBoundingClientRect();
      return { left: box.left, top: box.top, right: box.right, bottom: box.bottom };
    };
    const contains = (container, box) => box.left >= container.left - 1
      && box.top >= container.top - 1
      && box.right <= container.right + 1
      && box.bottom <= container.bottom + 1;
    const overlaps = (first, second) => first.left < second.right
      && first.right > second.left
      && first.top < second.bottom
      && first.bottom > second.top;
    const summaries = controls.map(control => {
      const box = toBox(control);
      const range = document.createRange();
      range.selectNodeContents(control);
      const contentBoxes = [...range.getClientRects()]
        .filter(contentBox => contentBox.width >= 1 && contentBox.height >= 1)
        .map(contentBox => ({
          left: contentBox.left,
          top: contentBox.top,
          right: contentBox.right,
          bottom: contentBox.bottom
        }));
      return {
        name: control.getAttribute("aria-label") || control.textContent.trim(),
        box,
        contentBoxes,
        width: box.right - box.left,
        height: box.bottom - box.top,
        contentContained: contentBoxes.length > 0
          && contentBoxes.every(contentBox => contains(box, contentBox))
      };
    });
    const collisions = [];
    for (let firstIndex = 0; firstIndex < summaries.length; firstIndex += 1) {
      for (let secondIndex = firstIndex + 1; secondIndex < summaries.length; secondIndex += 1) {
        if (overlaps(summaries[firstIndex].box, summaries[secondIndex].box)) {
          collisions.push([summaries[firstIndex].name, summaries[secondIndex].name]);
        }
      }
    }
    return {
      controls: summaries,
      failures: summaries.filter(control => (
        control.width < 56
        || control.height < 56
        || !control.contentContained
      )),
      collisions
    };
  });
  expect(geometry.controls.map(control => control.name).sort(), `${state} exposes book discovery and the comprehension doorway`).toEqual(["Find a book", "Reading Comprehension"]);
  expect(
    geometry.failures,
    `${state} keeps every filter label and icon inside its 56px+ control: ${JSON.stringify(geometry.failures)}`
  ).toEqual([]);
  expect(
    geometry.collisions,
    `${state} keeps reading filters from overlapping: ${JSON.stringify(geometry.collisions)}`
  ).toEqual([]);
}

async function expectLibraryBookCopyReadable(surface, state) {
  const failures = await surface.locator(".kg-shelf-grid .kg-book-card:not(.kg-book-card--more)")
    .evaluateAll(cards => cards.flatMap((card, cardIndex) => {
      const main = card.querySelector(".kg-book-card-main");
      const cover = card.querySelector(".kg-book-cover");
      const title = card.querySelector(".kg-book-title");
      const purpose = card.querySelector(".kg-book-purpose");
      const stars = card.querySelector(".kg-book-stars");
      const toBox = node => {
        const box = node?.getBoundingClientRect();
        return box && ({ left: box.left, top: box.top, right: box.right, bottom: box.bottom });
      };
      const cardBox = toBox(card);
      const mainBox = toBox(main);
      const coverBox = toBox(cover);
      const titleBox = toBox(title);
      const purposeBox = toBox(purpose);
      const starsBox = toBox(stars);
      const contains = (container, box) => Boolean(container && box)
        && box.left >= container.left - 1
        && box.top >= container.top - 1
        && box.right <= container.right + 1
        && box.bottom <= container.bottom + 1;
      const containsTextInk = (container, box) => Boolean(container && box)
        && box.left >= container.left - 1
        && box.right <= container.right + 1
        // Production display-font ink can extend four pixels beyond its CSS
        // line box without being clipped; card containment remains strict.
        && box.top >= container.top - 4
        && box.bottom <= container.bottom + 4;
      const textBoxes = node => {
        if (!node) return [];
        const range = document.createRange();
        range.selectNodeContents(node);
        return [...range.getClientRects()].map(box => ({
          left: box.left,
          top: box.top,
          right: box.right,
          bottom: box.bottom
        }));
      };
      const titleTextBoxes = textBoxes(title);
      const visibleTitleTextBoxes = titleTextBoxes.filter(box => (
        titleBox && box.bottom > titleBox.top && box.top < titleBox.bottom
      ));
      const purposeTextBoxes = textBoxes(purpose);
      const isPainted = node => {
        if (!node) return false;
        const style = getComputedStyle(node);
        const box = node.getBoundingClientRect();
        return node.textContent.trim().length > 0
          && style.display !== "none"
          && style.visibility !== "hidden"
          && Number.parseFloat(style.opacity || "1") > 0
          && style.color !== "rgba(0, 0, 0, 0)"
          && box.width >= 1
          && box.height >= 1;
      };
      const readable = Boolean(
        isPainted(title)
        && isPainted(purpose)
        && visibleTitleTextBoxes.length > 0
        && purposeTextBoxes.length > 0
      )
        && title.scrollWidth <= title.clientWidth + 1
        && purpose.scrollWidth <= purpose.clientWidth + 1
        && visibleTitleTextBoxes.every(box => containsTextInk(titleBox, box))
        && purposeTextBoxes.every(box => containsTextInk(purposeBox, box));
      const contentContained = [mainBox, coverBox, titleBox, purposeBox]
        .every(box => contains(cardBox, box));
      const retiredQuizStarsAbsent = stars === null;
      if (readable && contentContained && retiredQuizStarsAbsent && main.scrollWidth <= main.clientWidth + 1) return [];
      return [{
        cardIndex,
        title: title.textContent.trim(),
        card: cardBox,
        main: { ...mainBox, clientWidth: main.clientWidth, scrollWidth: main.scrollWidth },
        titleBox: { ...titleBox, clientWidth: title.clientWidth, scrollWidth: title.scrollWidth },
        purposeBox: { ...purposeBox, clientWidth: purpose.clientWidth, scrollWidth: purpose.scrollWidth },
        stars: starsBox,
        visibleTitleTextBoxes,
        purposeTextBoxes,
        readable,
        contentContained,
        retiredQuizStarsAbsent
      }];
    }));
  expect(
    failures,
    `${state} keeps every visible book title and reading-help label readable inside its card: ${JSON.stringify(failures)}`
  ).toEqual([]);
}

async function expectFocusedControlFullyRevealed(control, state, { focusControl = true } = {}) {
  const tabIndex = await control.evaluate(element => element.tabIndex);
  expect(
    tabIndex,
    `${state} remains in sequential keyboard navigation`
  ).toBeGreaterThanOrEqual(0);
  if (focusControl) {
    await control.evaluate(element => {
      let ancestor = element.parentElement;
      while (ancestor) {
        const overflowX = getComputedStyle(ancestor).overflowX;
        if (/(auto|scroll)/.test(overflowX)) ancestor.scrollLeft = 0;
        ancestor = ancestor.parentElement;
      }
      // Suppress Chromium's automatic focus scroll so the assertion exercises
      // the app's focus-aware rail behaviour, including nested phone rails.
      element.focus({ preventScroll: true });
    });
  }
  await expect(control, `${state} receives keyboard focus`).toBeFocused();

  const readGeometry = () => control.evaluate(element => {
    const toBox = rect => ({
      left: rect.left,
      top: rect.top,
      right: rect.right,
      bottom: rect.bottom
    });
    const target = toBox(element.getBoundingClientRect());
    const style = getComputedStyle(element);
    const outlineWidth = Number.parseFloat(style.outlineWidth) || 0;
    const outlineOffset = Number.parseFloat(style.outlineOffset) || 0;
    const expectedOutlineColor = element.matches(".kg-segment.is-active")
      ? "rgb(255, 255, 255)"
      : "rgb(24, 38, 62)";
    const focusRingOutset = element.matches(":focus-visible")
      ? Math.max(0, outlineWidth + outlineOffset)
      : 0;
    const paintedFocus = {
      left: target.left - focusRingOutset,
      top: target.top - focusRingOutset,
      right: target.right + focusRingOutset,
      bottom: target.bottom + focusRingOutset
    };
    const clips = [{
      name: "viewport",
      clipsX: true,
      clipsY: true,
      box: { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight }
    }];
    let ancestor = element.parentElement;
    while (ancestor) {
      const style = getComputedStyle(ancestor);
      const clipsX = /(auto|hidden|scroll|clip)/.test(style.overflowX);
      const clipsY = /(auto|hidden|scroll|clip)/.test(style.overflowY);
      if (clipsX || clipsY) {
        clips.push({
          name: ancestor.className || ancestor.tagName,
          clipsX,
          clipsY,
          box: toBox(ancestor.getBoundingClientRect())
        });
      }
      ancestor = ancestor.parentElement;
    }
    const failures = clips.filter(clip => (
      (clip.clipsX && (
        paintedFocus.left < clip.box.left - 1
        || paintedFocus.right > clip.box.right + 1
      ))
      || (clip.clipsY && (
        paintedFocus.top < clip.box.top - 1
        || paintedFocus.bottom > clip.box.bottom + 1
      ))
    ));
    return {
      target,
      paintedFocus,
      focusRingOutset,
      outlineStyle: style.outlineStyle,
      outlineWidth,
      outlineColor: style.outlineColor,
      expectedOutlineColor,
      clips,
      failures
    };
  });

  await expect.poll(async () => (await readGeometry()).failures.length, {
    message: `${state} becomes fully visible inside the viewport and every clipping ancestor`
  }).toBe(0);
  const geometry = await readGeometry();
  expect(
    geometry.failures,
    `${state} is not partially clipped after focus: ${JSON.stringify(geometry)}`
  ).toEqual([]);
  expect(geometry.outlineStyle, `${state} paints a keyboard outline`).not.toBe("none");
  expect(geometry.outlineWidth, `${state} keeps a 3px keyboard outline`).toBeGreaterThanOrEqual(3);
  expect(
    geometry.outlineColor,
    `${state} uses the high-contrast Reading focus color: ${JSON.stringify(geometry)}`
  ).toBe(geometry.expectedOutlineColor);
  return geometry;
}

async function expectLibraryPortraitShelves(surface, state) {
  const geometry = await surface.evaluate(element => {
    const serialise = rect => ({
      left: rect.left,
      top: rect.top,
      right: rect.right,
      bottom: rect.bottom,
      width: rect.width,
      height: rect.height
    });
    const overlaps = (first, second) => first.left < second.right - 1
      && first.right > second.left + 1
      && first.top < second.bottom - 1
      && first.bottom > second.top + 1;
    const tabbar = document.querySelector(".kg-tabbar")?.getBoundingClientRect();
    const shelves = [...element.querySelectorAll(".kg-shelf-grid")].map((grid, shelfIndex) => {
      const gridBox = serialise(grid.getBoundingClientRect());
      const gridStyle = getComputedStyle(grid);
      const cards = [...grid.querySelectorAll(":scope > .kg-book-card")].map((card, cardIndex) => {
        const cardBox = serialise(card.getBoundingClientRect());
        const contentLeft = cardBox.left - gridBox.left + grid.scrollLeft;
        const textFailures = [...card.querySelectorAll(".kg-book-title, .kg-book-purpose")]
          .flatMap(textNode => {
            const range = document.createRange();
            range.selectNodeContents(textNode);
            const boxes = [...range.getClientRects()]
              .filter(box => box.width >= 1 && box.height >= 1)
              .map(serialise);
            return boxes.some(box => (
              box.left < cardBox.left - 1
              || box.right > cardBox.right + 1
              || box.top < cardBox.top - 1
              || box.bottom > cardBox.bottom + 1
            )) ? [{ text: textNode.textContent.trim(), boxes }] : [];
          });
        return {
          cardIndex,
          name: card.textContent.trim(),
          box: cardBox,
          contentLeft,
          offsetWidth: card.offsetWidth,
          height: cardBox.height,
          textFailures,
          verticallyInsideGrid: cardBox.top >= gridBox.top - 1
            && cardBox.bottom <= gridBox.bottom + 1,
          insideScrollableWidth: contentLeft >= -1
            && contentLeft + card.offsetWidth <= grid.scrollWidth + 1,
          aboveTabbar: !tabbar || cardBox.bottom <= tabbar.top + 1
        };
      });
      const collisions = [];
      for (let first = 0; first < cards.length; first += 1) {
        for (let second = first + 1; second < cards.length; second += 1) {
          if (overlaps(cards[first].box, cards[second].box)) {
            collisions.push([cards[first].name, cards[second].name]);
          }
        }
      }
      return {
        shelfIndex,
        box: gridBox,
        overflowY: gridStyle.overflowY,
        clientHeight: grid.clientHeight,
        scrollHeight: grid.scrollHeight,
        rowTops: [...new Set(cards.map(card => Math.round(card.box.top)))],
        cards,
        collisions
      };
    });
    return {
      shelves,
      route: {
        clientHeight: element.clientHeight,
        scrollHeight: element.scrollHeight
      },
      page: {
        viewportHeight: window.innerHeight,
        scrollHeight: document.documentElement.scrollHeight
      }
    };
  });

  expect(
    geometry.shelves.length,
    `${state} keeps one governed picture shelf mounted`
  ).toBe(1);
  expect(
    geometry.shelves[0].cards.length,
    `${state} shows a row of complete books`
  ).toBe(3);
  const failures = geometry.shelves.flatMap(shelf => {
    const cardFailures = shelf.cards.filter(card => (
      card.box.width < 56
      || card.height < 56
      || !card.verticallyInsideGrid
      || !card.insideScrollableWidth
      || !card.aboveTabbar
      || card.textFailures.length > 0
    ));
    return shelf.collisions.length > 0
      || cardFailures.length > 0
      ? [{ ...shelf, cardFailures }]
      : [];
  });
  expect(
    failures,
    `${state} keeps every natural card row and text fragment contained: ${JSON.stringify(failures)}`
  ).toEqual([]);
  await expect(surface).toHaveCSS("overflow-y", "clip");
  await expect(surface.getByRole("navigation", { name: "Books pages" })).toBeInViewport({ ratio: 1 });
  await expectFocusedControlFullyRevealed(surface.locator(".kg-book-card").last(), `${state} last book`);
  expect(
    geometry.page.scrollHeight,
    `${state} stays inside the shortened visual viewport: ${JSON.stringify(geometry.page)}`
  ).toBeLessThanOrEqual(geometry.page.viewportHeight + 1);
}

async function openChildSurface(page, route, profile) {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: profile.width, height: profile.height });
  if (route.id === "cycle-practice") {
    // Inspect the same authored question at every size. Real sessions still
    // choose their own seed; a random question cannot be a visual baseline.
    await page.addInitScript(({ key, version, revision }) => {
      localStorage.setItem(key, JSON.stringify({
        version, activityRevision: revision, mode: "practice", practiceSeed: "child-device-matrix",
        practiceIndex: 0, pass: 0, assessmentIndex: 0, assessmentRecords: [], practiceRecords: [],
        attempts: 0, pendingAttempt: null, result: null, paused: false, earnedCount: 0,
        attemptId: "synthetic-device-matrix", startedAt: "2026-09-30T00:00:00.000Z"
      }));
    }, { key: cycleStorageKey("child-surface-preview", "preview", "cycle-1"), version: CYCLE_PRACTICE_VERSION, revision: CYCLE_ACTIVITY_REVISION });
  }
  await page.goto(`/preview/child-surfaces.html?surface=${route.id}`, { waitUntil: "domcontentloaded" });
  const surface = page.locator(`[data-child-surface="${route.id}"]`);
  await expect(surface).toBeVisible();
  await expect(surface.locator("[data-child-title]")).toBeVisible();
  await expect(surface.locator("[data-child-primary]")).toHaveCount(1);
  if (route.id === "sound-seekers") {
    await expect(surface.locator("[data-child-primary]")).toBeEnabled();
    await expect(surface.locator('canvas')).toHaveAttribute('tabindex', '-1');
    // The title controls can be ready before the async landscape renderer.
    // A blank backing plane is not a valid picture of the child surface.
    await expect(surface).toHaveAttribute('data-scene-ready', 'true', { timeout: 50_000 });
  }
  await expectVisibleImagesReady(surface, `${route.id} at ${profile.id}`);
  await page.evaluate(() => document.fonts?.ready);
  if (route.id === "cycle-practice") {
    // A first-load autoplay may still be playing or be blocked without a user
    // gesture. Capture the same genuinely delivered instruction state at every
    // size; animation disabling alone cannot settle media playback.
    const instructionAudio = surface.getByRole("button", { name: "Hear what to do", exact: true });
    await instructionAudio.click();
    await expect(instructionAudio, `${route.id} at ${profile.id} delivers its recorded instruction`).toHaveAttribute("data-audio-state", "ready", { timeout: 20_000 });
    await expect(surface.getByRole("status", { name: "Activity readiness", exact: true })).toHaveText(/^Your turn — (?:tap|trace)$/);
    await expect(surface.locator(".cycle-readiness--listening")).toHaveCount(0);
  }
  expect(errors, `${route.id} at ${profile.id} has no page errors`).toEqual([]);
  return surface;
}

test.describe("student route and device combinations", () => {
  test.describe.configure({ mode: "parallel" });
  for (const profile of STUDENT_DEVICE_PROFILES) {
    for (const route of CHILD_SURFACE_ROUTES) {
      test(`A3.6 ${route.id} passes the ${profile.id} matrix`, async ({ page }) => {
      if (route.id === "sound-seekers") test.setTimeout(90_000);
      const state = `${route.id} at ${profile.id}`;
      const surface = await openChildSurface(page, route, profile);
      await expectHeadingTextFragmentsContained(surface, state);
      await expectPrimaryActionInInitialPane(surface, state);
      await expectVisibleRecommendationReasons(
        surface,
        state,
        COMPACT_RECOMMENDATION_SURFACES[route.id]
      );
      await expectNoHorizontalOverflow(page, state);
      await expectMinimumTargets(surface, state);
      await expectKeyboardState(page, surface, state);
      if (route.id === "student-home") await expectHomeDoorLabels(surface, state);
      if (route.id === "adventure-map") {
        await expect(surface.locator('.kg-atlas-pal')).toHaveAttribute('data-placement', 'clear');
        const guideOverlaps = await surface.evaluate(element => {
          const guide = element.querySelector('.kg-atlas-pal').getBoundingClientRect();
          return [...element.querySelectorAll('.kg-atlas-stop, .kg-atlas-stop-name, .kg-atlas-heading, .kg-atlas-world, .kg-atlas-continue, .kg-atlas-browse')]
            .filter(node => { const rect = node.getBoundingClientRect(); return rect.width > 0 && rect.height > 0
              && guide.left < rect.right && guide.right > rect.left && guide.top < rect.bottom && guide.bottom > rect.top; })
            .map(node => node.dataset.stop || node.className);
        });
        expect(guideOverlaps, `${state} Guide leaves every numbered stop, label and fixed control clear`).toEqual([]);
        await expectPrimaryMapDestinationLabel(surface, state);
        const overflow = await surface.locator(".kg-map-card-text :is(strong, small)").evaluateAll(labels => labels.flatMap(label => {
          const card = label.closest(".kg-map-card").getBoundingClientRect();
          const range = document.createRange(); range.selectNodeContents(label);
          const fragments = [...range.getClientRects()].filter(box => box.width > 0 && box.height > 0);
          return fragments.some(box => box.top < card.top - 1 || box.bottom > card.bottom + 1 || box.left < card.left - 1 || box.right > card.right + 1)
            ? [label.textContent.trim()] : [];
        }));
        expect(overflow, `${state} contains the complete destination and its explanation after keyboard interaction`).toEqual([]);
      }
      if (route.id === "adventure-map" && profile.id === "tablet-portrait") {
        await expectTabletMapDestinationLabels(surface, state);
      }
      if (route.id === "phonics") await expectOpenAlphabetClear(surface, state);
      if (route.id === "arcade" && profile.family === "small-phone") {
        await expectCompactArcadeGalleryClear(surface);
      }
      if (route.id === "arcade" && profile.id === "small-phone-landscape") {
        await expectArcadeTitleContained(surface, state);
      }
      if (route.id === "my-hollow" && profile.id.startsWith("small-phone-")) {
        await expectCompactHollowOverlaysSeparated(surface, state);
      }
      await expect(page).toHaveScreenshot(`student-device-${route.id}-${profile.id}.png`, {
        animations: "disabled",
        caret: "hide",
        fullPage: false,
        maxDiffPixelRatio: 0.01
      });
      });
    }
  }
});

test("A3.6 control guard preserves Playwright visibility semantics", async ({ page }) => {
  await page.setContent(`
    <style>button, summary { width: 56px; height: 56px; } .hidden { visibility: hidden; }</style>
    <main data-child-surface="control-guard">
      <button id="plain">Plain</button>
      <button id="transparent" style="opacity:0">Transparent</button>
      <button id="offscreen" style="position:fixed;top:2000px">Offscreen</button>
      <button id="contents" style="display:contents"><span>Contents</span></button>
      <button id="display-none" style="display:none">Display none</button>
      <button id="hidden" class="hidden">Hidden</button>
      <button id="zero" style="width:0;height:0;padding:0;border:0">Zero box</button>
      <button id="disabled" disabled>Disabled</button>
      <details><summary id="summary">Summary</summary><button id="closed-detail">Closed</button></details>
    </main>
  `);
  const surface = page.locator("[data-child-surface]");
  const previousVisible = [];
  for (const control of await surface.locator(INTERACTIVE_SELECTOR).elementHandles()) {
    if (await control.isVisible()) previousVisible.push(await control.getAttribute("id"));
  }
  const batchedVisible = await visibleControls(surface).evaluateAll(controls => controls.map(control => control.id));
  expect(batchedVisible).toEqual(previousVisible);
  expect(batchedVisible).toEqual(["plain", "transparent", "offscreen", "contents", "summary"]);
});

test("A3.6 control guard measures every catalogue control and the exact target floor", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.setContent(`
    <style>
      html, body { margin: 0; overflow: hidden; }
      .catalogue { width: 300px; height: 160px; overflow-y: auto; }
      button { display: block; box-sizing: border-box; width: 56px; height: 56px; border: 0; padding: 0; }
    </style>
    <main data-child-surface="control-guard"><div class="catalogue">
      ${Array.from({ length: 227 }, (_, index) => `<button aria-label="Choice ${index}">Choice ${index}</button>`).join("")}
    </div></main>
  `);
  const surface = page.locator("[data-child-surface]");
  const lastControl = surface.locator("button").last();
  await expect(visibleControls(surface)).toHaveCount(227);
  expect(await readMinimumTargetFailures(surface)).toEqual({ count: 227, failures: [] });
  for (const axis of ["width", "height"]) {
    await lastControl.evaluate((element, { axis, minimum }) => {
      element.style.width = `${minimum}px`;
      element.style.height = `${minimum}px`;
      element.style[axis] = `${minimum - 1}px`;
    }, { axis, minimum: STUDENT_MINIMUM_TARGET_PX });
    const result = await readMinimumTargetFailures(surface);
    expect(result.count).toBe(227);
    expect(result.failures).toEqual([{
      problem: "target", index: 226, name: "Choice 226",
      width: STUDENT_MINIMUM_TARGET_PX - (axis === "width" ? 1 : 0),
      height: STUDENT_MINIMUM_TARGET_PX - (axis === "height" ? 1 : 0)
    }]);
    await expect(expectMinimumTargets(surface, `undersized ${axis}`)).rejects.toThrow("controls below");
  }
  await lastControl.evaluate((element, minimum) => {
    element.style.width = `${minimum}px`;
    element.style.height = `${minimum}px`;
  }, STUDENT_MINIMUM_TARGET_PX);
  await expectMinimumTargets(surface, "exact target floor in a native catalogue");
});

test("A3.6 control guard rejects an unreachable offscreen control until its scroll path exists", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.setContent(`
    <style>
      html, body { margin: 0; overflow: hidden; }
      .catalogue { position: relative; width: 300px; height: 160px; overflow: hidden; }
      button { box-sizing: border-box; width: 56px; height: 56px; border: 0; padding: 0; }
      .last { position: absolute; left: 0; top: 640px; }
    </style>
    <main data-child-surface="control-guard"><div class="catalogue">
      <button>First</button><button class="last" aria-label="Last choice">Last</button>
    </div></main>
  `);
  const surface = page.locator("[data-child-surface]");
  expect(await readMinimumTargetFailures(surface)).toEqual({ count: 2, failures: [{
    problem: "clipped", index: 1, name: "Last choice", left: 0, top: 640, right: 56, bottom: 696
  }] });
  await expect(expectMinimumTargets(surface, "unreachable choice")).rejects.toThrow("clipped without a scroll path");
  await surface.locator(".catalogue").evaluate(element => { element.style.overflowY = "auto"; });
  await expectMinimumTargets(surface, "offscreen choice with a native scroll path");
});

for (const profile of STUDENT_DEVICE_PROFILES) {
  test(`A3.6 Story Quest shelf and reader at ${profile.id}`, async ({ page }) => {
    test.setTimeout(75_000);
    await installFullscreenMock(page);
    const route = CHILD_SURFACE_ROUTES.find(candidate => candidate.id === "story-quests");
    const surface = await openChildSurface(page, route, profile);
    await expectHeadingTextFragmentsContained(surface, profile.id);
    await expectPrimaryActionInInitialPane(surface, profile.id);
    await expectNoHorizontalOverflow(page, profile.id);
    await expectMinimumTargets(surface, profile.id);
    await expectKeyboardState(page, surface, profile.id);
    await expect.soft(page).toHaveScreenshot(`student-device-story-quests-${profile.id}.png`, {
      animations: "disabled", caret: "hide", maxDiffPixelRatio: 0.01
    });
    await page.getByRole("button", { name: "Moonwood", exact: true }).click();
    await (await showStoryQuestCard(page, page.getByRole("button", { name: "Open Dewdrop and Flint: The Hidden Glow", exact: true }))).click();
    const reader = page.locator(".story-quest-reader");
    const nextScene = reader.getByRole("button", { name: "Next", exact: true });
    await expect(nextScene).toBeInViewport({ ratio: 1 });
    await showStoryQuestReaderPane(reader, "Picture");
    await expectRequiredImageReady(page, reader.locator('.story-quest-image'), `${profile.id} Story Quest reader`);
    await expectVisibleImagesReady(page, `${profile.id} Story Quest reader`);
    await expectMinimumTargets(reader, `${profile.id} Story Quest reader`);
    await expectNoHorizontalOverflow(page, `${profile.id} Story Quest reader`);
    await reader.locator("summary").click();
    await reader.getByRole("button", { name: "Full screen", exact: true }).click();
    await expect(reader).toHaveClass(/fullscreen/);
    await expectFullscreenHistory(page, ["enter"], `${profile.id} Story Quest reader`);
    await showStoryQuestReaderPane(reader, "Picture");
    await expectRequiredImageReady(page, reader.locator('.story-quest-image'), `${profile.id} fullscreen Story Quest`);
    const pictureHeight = await reader.locator(".story-quest-image-stage").evaluate(element => element.getBoundingClientRect().height);
    expect(pictureHeight, `${profile.id} full screen must not collapse the illustration`).toBeGreaterThan(100);
    await expectMinimumTargets(reader, `${profile.id} fullscreen Story Quest`);
    await expectNoHorizontalOverflow(page, `${profile.id} fullscreen Story Quest`);
    await page.mouse.move(0, 0);
    await expect.soft(page).toHaveScreenshot(`story-quest-reader-${profile.id}.png`, {
      animations: "disabled", caret: "hide", maxDiffPixelRatio: 0.01
    });
    await showStoryQuestReaderPane(reader, "Read");
    await expect(nextScene).toBeInViewport({ ratio: 1 });
    await reader.locator("summary").click();
    await reader.getByRole("button", { name: "Exit full screen", exact: true }).click();
    await expectFullscreenHistory(page, ["enter", "exit"], `${profile.id} Story Quest reader`);
  });
}

for (const profile of STUDENT_DEVICE_PROFILES.filter(({ family }) => ["small-phone", "tablet"].includes(family))) {
  test(`A3.6 Story Quest switches illustrated clues in place at ${profile.id}`, async ({ page }) => {
    const route = CHILD_SURFACE_ROUTES.find(candidate => candidate.id === "story-quests");
    const shelf = await openChildSurface(page, route, profile);
    await (await showStoryQuestCard(page, shelf.locator(".kg-quest-open").filter({ hasText: "A Quiet Hello" }))).click();
    const reader = page.locator(".story-quest-reader");
    await reader.getByRole("button", { name: "Next", exact: true }).click();
    await showStoryQuestReaderPane(reader, "Explore");
    const clue = reader.locator(".story-quest-clue-card");
    const image = clue.locator("img");
    const jump = reader.getByRole("button", { name: "Watch Shy jump" });
    const barn = reader.getByRole("button", { name: "Listen at the barn" });
    await jump.press("Enter");
    await expect(jump).toBeFocused();
    await expect(jump).toHaveAttribute("aria-pressed", "true");
    await expect(reader.getByText("Both feet leave the ground!")).toBeInViewport({ ratio: 1 });
    await expectRequiredImageReady(page, image, profile.id);
    await expect(clue).toHaveCSS("animation-name", "none");
    await expect(clue).toBeInViewport({ ratio: 1 });
    const firstCrop = await image.evaluate(node => node.style.transform);
    await barn.click();
    await expect(jump).toHaveAttribute("aria-pressed", "false");
    await expect(barn).toHaveAttribute("aria-pressed", "true");
    await expect(reader.getByText("That hello could fill the whole barn!")).toBeInViewport({ ratio: 1 });
    await expectRequiredImageReady(page, image, profile.id);
    await expect(clue).toBeInViewport({ ratio: 1 });
    expect(await image.evaluate(node => node.style.transform)).not.toBe(firstCrop);
    const hear = reader.getByRole("button", { name: "Hear what you found" });
    await expect(hear).toBeEnabled();
    await expect(hear).toBeInViewport({ ratio: 1 });
    await expect(reader).toHaveAttribute("data-page-id", "p04_call_shy");
    await expectNoHorizontalOverflow(page, profile.id);
  });
}

test("A3.6 required Story Quest image readiness waits for a delayed image and rejects a failed image", async ({ page }) => {
  // This opens the full shelf twice and intentionally waits for a failed
  // readiness assertion. Give both cold boots room on a shared runner.
  test.setTimeout(90_000);
  const profile = STUDENT_DEVICE_PROFILES.find(candidate => candidate.id === 'small-phone-portrait');
  const route = CHILD_SURFACE_ROUTES.find(candidate => candidate.id === 'story-quests');
  let releaseImage, requestedImage;
  const held = new Promise(resolve => { releaseImage = resolve; });
  const requested = new Promise(resolve => { requestedImage = resolve; });
  const pattern = '**/images/story-quests/moonwood/dewdrop-flint-lost-glow/p01_start.webp*';
  await page.route(pattern, async request => { requestedImage(); await held; await request.continue(); });
  await openChildSurface(page, route, profile);
  await page.getByRole('button', { name: 'Moonwood', exact: true }).click();
  const hiddenGlowCard = page.getByRole('button', { name: 'Open Dewdrop and Flint: The Hidden Glow', exact: true });
  await (await showStoryQuestCard(page, hiddenGlowCard)).click();
  await requested;
  const reader = page.locator('.story-quest-reader');
  await showStoryQuestReaderPane(reader, 'Picture');
  const image = reader.locator('.story-quest-image');
  let ready = false;
  const readiness = expectRequiredImageReady(page, image, 'delayed Story Quest image').then(() => { ready = true; });
  await page.waitForTimeout(150);
  expect(ready, 'The picture gate cannot pass while the actual request is held').toBe(false);
  expect(await image.evaluate(element => element.naturalWidth)).toBe(0);
  releaseImage();
  await readiness;
  const next = reader.getByRole('button', { name: 'Next', exact: true });
  await next.scrollIntoViewIfNeeded();
  await expect(next).toBeInViewport();

  await page.unroute(pattern);
  await page.route(pattern, request => request.abort('failed'));
  await page.reload();
  await page.getByRole('button', { name: 'Moonwood', exact: true }).click();
  await (await showStoryQuestCard(page, hiddenGlowCard)).click();
  await showStoryQuestReaderPane(reader, 'Picture');
  await expect(reader.locator('.story-quest-image-placeholder')).toBeVisible();
  await expect(expectRequiredImageReady(page, image, 'failed Story Quest image')).rejects.toThrow();
});

test("A3.6 heading containment rejects near-boundary glyph clipping", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/preview/child-surfaces.html?surface=reading-library");
  const surface = page.locator('[data-child-surface="reading-library"]');
  await expect(surface).toBeVisible();
  await page.evaluate(() => document.fonts?.ready);
  await page.addStyleTag({
    content: `
      [data-child-surface="reading-library"] [data-child-title] {
        display: block !important;
        height: 30px !important;
        min-height: 30px !important;
        max-height: 30px !important;
        line-height: 18px !important;
        overflow: hidden !important;
      }
    `
  });

  const failures = await headingTextFragmentFailures(surface);
  expect(failures, "the generic guard rejects a few pixels of clipped glyph ink").toHaveLength(1);
  const failure = failures[0];
  const excursion = Math.max(
    failure.heading.top - Math.min(...failure.inkBoxes.map(box => box.top)),
    Math.max(...failure.inkBoxes.map(box => box.bottom)) - failure.heading.bottom
  );
  expect(
    excursion,
    `the injected title clips beyond CSS-pixel rounding: ${JSON.stringify(failure)}`
  ).toBeGreaterThan(failure.pixelTolerance);
  expect(
    excursion,
    `the negative control stays near the title boundary: ${JSON.stringify(failure)}`
  ).toBeLessThan(6);
  const surfaceBox = await surface.boundingBox();
  expect(
    failure.inkBoxes.every(box => (
      box.top >= surfaceBox.y - 1
      && box.bottom <= surfaceBox.y + surfaceBox.height + 1
    )),
    "the negative control remains inside the whole surface, so a surface-only bound would miss it"
  ).toBe(true);
});

test("A3.6 heading containment permits visible ink outside an unclipped line box", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/preview/child-surfaces.html?surface=arcade");
  const surface = page.locator('[data-child-surface="arcade"]');
  const title = surface.locator("[data-child-title]");
  await expect(surface).toBeVisible();
  await page.evaluate(() => document.fonts?.ready);
  await page.addStyleTag({
    content: `
      [data-child-surface="arcade"] .lg-arcade-topband {
        padding-top: 20px !important;
      }
      [data-child-surface="arcade"] [data-child-title] {
        display: block !important;
        height: 8px !important;
        min-height: 8px !important;
        max-height: 8px !important;
        line-height: 8px !important;
        overflow: visible !important;
      }
    `
  });

  const geometry = await title.evaluate(element => {
    const titleBox = element.getBoundingClientRect();
    const clipBox = element.closest(".lg-arcade-topband").getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(element);
    const textBoxes = [...range.getClientRects()].map(box => ({
      left: box.left,
      top: box.top,
      right: box.right,
      bottom: box.bottom
    }));
    const contains = (container, box) => box.left >= container.left - 1
      && box.top >= container.top - 1
      && box.right <= container.right + 1
      && box.bottom <= container.bottom + 1;
    return {
      overflowY: getComputedStyle(element).overflowY,
      textEscapesLineBox: textBoxes.some(box => (
        box.top < titleBox.top - 1 || box.bottom > titleBox.bottom + 1
      )),
      textInsideHeader: textBoxes.length > 0 && textBoxes.every(box => contains(clipBox, box))
    };
  });
  expect(geometry).toEqual({
    overflowY: "visible",
    textEscapesLineBox: true,
    textInsideHeader: true
  });

  expect(
    await headingTextFragmentFailures(surface),
    "visible glyph ink remains valid when the actual clipping boundary contains it"
  ).toEqual([]);
});

test("A3.6 heading containment rejects ink clipped by an ancestor", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/preview/child-surfaces.html?surface=arcade");
  const surface = page.locator('[data-child-surface="arcade"]');
  const title = surface.locator("[data-child-title]");
  const header = surface.locator(".lg-arcade-topband");
  await expect(surface).toBeVisible();
  await page.evaluate(() => document.fonts?.ready);
  await page.addStyleTag({
    content: `
      [data-child-surface="arcade"] .lg-arcade-topband {
        box-sizing: border-box !important;
        height: 24px !important;
        min-height: 24px !important;
        max-height: 24px !important;
        padding-top: 20px !important;
        overflow: hidden !important;
      }
      [data-child-surface="arcade"] [data-child-title] {
        display: block !important;
        height: 8px !important;
        min-height: 8px !important;
        max-height: 8px !important;
        line-height: 8px !important;
        overflow: visible !important;
      }
    `
  });

  const geometry = await title.evaluate(element => {
    const titleBox = element.getBoundingClientRect();
    const clipBox = element.closest(".lg-arcade-topband").getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(element);
    const inkBoxes = [...range.getClientRects()].map(box => ({
      top: box.top,
      bottom: box.bottom
    }));
    return {
      titleOverflowY: getComputedStyle(element).overflowY,
      inkEscapesTitle: inkBoxes.some(box => (
        box.top < titleBox.top - 1 || box.bottom > titleBox.bottom + 1
      )),
      inkEscapesHeader: inkBoxes.some(box => (
        box.top < clipBox.top - 1 || box.bottom > clipBox.bottom + 1
      ))
    };
  });
  expect(geometry).toEqual({
    titleOverflowY: "visible",
    inkEscapesTitle: true,
    inkEscapesHeader: true
  });
  await expect(header).toHaveCSS("overflow-y", "hidden");

  const failures = await headingTextFragmentFailures(surface);
  expect(
    failures,
    "visible heading overflow is invalid when a clipping ancestor cuts off the glyph ink"
  ).toHaveLength(1);
  expect(failures[0].verticalClipBoxes.some(box => box.element === "lg-arcade-topband")).toBe(true);
});

test("A3.6 heading containment uses a bordered ancestor's inner clipping edge", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/preview/child-surfaces.html?surface=arcade");
  const surface = page.locator('[data-child-surface="arcade"]');
  const title = surface.locator("[data-child-title]");
  await expect(surface).toBeVisible();
  await page.evaluate(() => document.fonts?.ready);
  await page.addStyleTag({
    content: `
      [data-child-surface="arcade"] .lg-arcade-topband {
        box-sizing: border-box !important;
        align-items: flex-start !important;
        height: 29px !important;
        min-height: 29px !important;
        max-height: 29px !important;
        padding: 15px 18px 0 !important;
        border-width: 3px !important;
        border-style: solid !important;
        overflow: hidden !important;
      }
      [data-child-surface="arcade"] [data-child-title] {
        display: block !important;
        height: 8px !important;
        min-height: 8px !important;
        max-height: 8px !important;
        line-height: 8px !important;
        overflow: visible !important;
      }
    `
  });

  const geometry = await title.evaluate(element => {
    const style = getComputedStyle(element);
    const header = element.closest(".lg-arcade-topband");
    const headerRect = header.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(element);
    const textBoxes = [...range.getClientRects()];
    const context = document.createElement("canvas").getContext("2d");
    context.font = style.font;
    const metrics = context.measureText(element.textContent.trim());
    const fontMetricHeight = metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent;
    const inkBoxes = textBoxes.map(box => {
      const scaleY = box.height / fontMetricHeight;
      const baseline = box.top + (metrics.fontBoundingBoxAscent * scaleY);
      return {
        top: baseline - (metrics.actualBoundingBoxAscent * scaleY),
        bottom: baseline + (metrics.actualBoundingBoxDescent * scaleY)
      };
    });
    const stageScaleY = header.offsetHeight > 0
      ? headerRect.height / header.offsetHeight
      : 1;
    const clipTop = headerRect.top + (header.clientTop * stageScaleY);
    const clipBottom = clipTop + (header.clientHeight * stageScaleY);
    return {
      titleOverflowY: style.overflowY,
      headerOverflowY: getComputedStyle(header).overflowY,
      borderTop: header.clientTop,
      stageScaleY,
      clipTop,
      headerBottom: headerRect.bottom,
      clipBottom,
      mixedCoordinateBottom: headerRect.top + header.clientTop + header.clientHeight,
      inkBottom: Math.max(...inkBoxes.map(box => box.bottom)),
      borderContainsInk: inkBoxes.every(box => (
        box.top >= headerRect.top - 1 && box.bottom <= headerRect.bottom + 1
      )),
      innerEdgeClipsInk: inkBoxes.some(box => (
        box.top < clipTop - 1 || box.bottom > clipBottom + 1
      ))
    };
  });
  expect(geometry.titleOverflowY).toBe("visible");
  expect(geometry.headerOverflowY).toBe("hidden");
  expect(geometry.borderTop).toBe(3);
  expect(geometry.stageScaleY, "catalogue geometry uses actual viewport pixels").toBeCloseTo(1, 2);
  expect(geometry.borderContainsInk, JSON.stringify(geometry)).toBe(true);
  expect(geometry.innerEdgeClipsInk, JSON.stringify(geometry)).toBe(true);

  const failures = await headingTextFragmentFailures(surface);
  expect(
    failures,
    "a border-box match cannot hide ink clipped at the ancestor's inner overflow edge"
  ).toHaveLength(1);
  const ancestorClip = failures[0].verticalClipBoxes
    .find(box => box.element === "lg-arcade-topband");
  expect(ancestorClip).toBeDefined();
  expect(ancestorClip.top).toBeCloseTo(geometry.clipTop, 1);
  expect(ancestorClip.bottom).toBeCloseTo(geometry.clipBottom, 1);
});

test("A3.6 Story Quests keeps its primary card visible with wider font metrics", async ({ page }) => {
  test.setTimeout(75_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/preview/child-surfaces.html?surface=story-quests", { waitUntil: "domcontentloaded" });
  const surface = page.locator('[data-child-surface="story-quests"]');
  await expect(surface).toBeVisible();
  // This deterministic fallback reproduces Ubuntu's 194px header and the
  // exact y274–524 primary-card failure even when the local webfont is narrow.
  await page.addStyleTag({
    content: `
      [data-child-surface="story-quests"] .kg-quests-head .kg-title,
      [data-child-surface="story-quests"] .kg-quests-head .kg-quests-pill {
        font-family: ui-monospace, monospace !important;
        letter-spacing: 0.02em;
      }
    `
  });
  await expectVisibleImagesReady(page, "Story Quests with wider font metrics");
  await page.evaluate(() => document.fonts?.ready);

  await expectPrimaryActionInInitialPane(surface, "Story Quests with wider font metrics");
  const headerCopyFailures = await surface.locator(".kg-quests-head .kg-title, .kg-quests-pill")
    .evaluateAll(nodes => nodes.flatMap(node => {
      const box = node.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(node);
      const textBoxes = [...range.getClientRects()];
      const contained = textBoxes.every(textBox => (
        textBox.left >= box.left - 1
        && textBox.top >= box.top - 1
        && textBox.right <= box.right + 1
        && textBox.bottom <= box.bottom + 1
      ));
      return node.textContent.trim() && textBoxes.length > 0 && contained
        ? []
        : [{
            text: node.textContent.trim(),
            box: { left: box.left, top: box.top, right: box.right, bottom: box.bottom },
            textBoxes: textBoxes.map(textBox => ({
              left: textBox.left,
              top: textBox.top,
              right: textBox.right,
              bottom: textBox.bottom
            }))
          }];
    }));
  expect(
    headerCopyFailures,
    "Story Quests keeps its wider heading and subtitle visibly contained"
  ).toEqual([]);
  const headerControls = surface.locator(".kg-back, .kg-segment-tray .kg-segment");
  await expect(headerControls).toHaveCount(4);
  const headerControlBoxes = await headerControls.evaluateAll(nodes => (
    nodes.map(node => {
      const box = node.getBoundingClientRect();
      return { width: box.width, height: box.height };
    })
  ));
  expect(
    headerControlBoxes.every(box => box.width >= 56 && box.height >= 56),
    `Story Quests keeps its Back and world controls at least 56px square: ${JSON.stringify(headerControlBoxes)}`
  ).toBe(true);
});

test("A3.6 Reading Library tablet portrait keeps filters and book copy clear", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/preview/child-surfaces.html?surface=reading-library");
  const surface = page.locator('[data-child-surface="reading-library"]');
  await expect(surface).toBeVisible();
  // Exercise a deterministic wider fallback so this geometry contract covers
  // Linux without depending on which host font happens to win locally.
  await page.addStyleTag({
    content: `
      [data-child-surface="reading-library"] .kg-books-head button,
      [data-child-surface="reading-library"] .kg-book-title,
      [data-child-surface="reading-library"] .kg-book-purpose {
        font-family: ui-monospace, monospace !important;
        letter-spacing: 0.01em;
      }
    `
  });
  await expectVisibleImagesReady(page, "Reading Library tablet portrait");
  await page.evaluate(() => document.fonts?.ready);

  await expectLibraryPortraitShelves(surface, "Reading Library tablet portrait");
  await expectLibraryBookCopyReadable(surface, "Reading Library tablet portrait");
  await expectLibraryHeaderControlsClear(surface, "Reading Library tablet portrait");
  await expectNoHorizontalOverflow(page, "Reading Library tablet portrait");
});

test("A3.6 Reading Library shows app book levels without child placement or a decodable claim", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/preview/child-surfaces.html?surface=reading-library");
  const surface = page.locator('[data-child-surface="reading-library"]');
  await surface.getByRole("button", { name: "Find a book", exact: true }).click();
  await surface.getByRole("button", { name: "Read together", exact: true }).click();
  await surface.getByRole("button", { name: "Back to shelf", exact: true }).click();
  await expect(surface.getByRole("region", { name: "Read together", exact: true })).toBeVisible();
  await expect(surface.locator(".kg-book-card").first()).toBeVisible();
  expect(await surface.locator(".kg-book-purpose").allTextContents()).not.toContain("Read it yourself");
  await expect(surface.getByRole("navigation", { name: "Book levels", exact: true })).toBeVisible();
  await expect(surface).not.toContainText(/Level [A-Z]|C Standard|C Extended/);
});

for (const viewport of [
  { id: "tablet landscape", width: 1024, height: 768 },
  { id: "desktop", width: 1280, height: 900 }
]) {
  test(`A3.6 Reading Library shows complete shelf titles at ${viewport.id}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(viewport);
    await page.goto("/preview/child-surfaces.html?surface=reading-library");
    const surface = page.locator('[data-child-surface="reading-library"]');
    await expect(surface).toBeVisible();
    await expectVisibleImagesReady(page, `Reading Library at ${viewport.id}`);
    await page.evaluate(() => document.fonts?.ready);

    const inventory = await surface.locator(".kg-shelf-grid").evaluateAll(grids => ({
      shelfCount: grids.length,
      cardsPerShelf: grids.map(grid => grid.querySelectorAll(":scope > .kg-book-card").length),
      titleCount: grids.reduce((count, grid) => (
        count + grid.querySelectorAll(":scope > .kg-book-card:not(.kg-book-card--more) .kg-book-title").length
      ), 0)
    }));
    expect(inventory.shelfCount).toBe(1);
    expect(inventory.cardsPerShelf[0], "visible books fill a single shelf page").toBeGreaterThanOrEqual(4);
    expect(inventory.titleCount).toBe(inventory.cardsPerShelf[0]);
    await expect(surface.getByRole("navigation", { name: "Books pages" })).toBeInViewport({ ratio: 1 });

    const failures = await surface
      .locator(".kg-shelf-grid .kg-book-card:not(.kg-book-card--more) .kg-book-title")
      .evaluateAll(titles => titles.flatMap(title => {
        const titleBox = title.getBoundingClientRect();
        const style = getComputedStyle(title);
        const range = document.createRange();
        range.selectNodeContents(title);
        const textBoxes = [...range.getClientRects()]
          .filter(box => box.width >= 1 && box.height >= 1)
          .map(box => ({
            left: box.left,
            top: box.top,
            right: box.right,
            bottom: box.bottom
          }));
        const painted = title.textContent.trim().length > 0
          && style.display !== "none"
          && style.visibility !== "hidden"
          && Number.parseFloat(style.opacity || "1") > 0
          && style.color !== "rgba(0, 0, 0, 0)"
          && titleBox.width >= 1
          && titleBox.height >= 1;
        const fullyVisible = painted
          && title.scrollWidth <= title.clientWidth + 1
          && textBoxes.length > 0 && textBoxes.every(box => (
          box.left >= titleBox.left - 1
          && box.right <= titleBox.right + 1
          // The display font can paint up to five pixels beyond its CSS line box;
          // a hidden third line exceeds this tolerance by a full line height.
          && box.top >= titleBox.top - 5
          && box.bottom <= titleBox.bottom + 5
        ));
        return fullyVisible
          ? []
          : [{
              title: title.textContent.trim(),
              titleBox: {
                left: titleBox.left,
                top: titleBox.top,
                right: titleBox.right,
                bottom: titleBox.bottom
              },
              painted,
              style: {
                display: style.display,
                visibility: style.visibility,
                opacity: style.opacity,
                color: style.color
              },
              textBoxes
            }];
      }));

    expect(
      failures,
      `${viewport.id} keeps every Reading Library title fully visible without an ellipsis: ${JSON.stringify(failures)}`
    ).toEqual([]);

    const layoutFailures = await surface.locator(".kg-shelf-grid").evaluateAll(grids => (
      grids.flatMap((grid, shelfIndex) => {
        const gridBox = grid.getBoundingClientRect();
        const contains = (container, box) => box.left >= container.left - 1
          && box.top >= container.top - 1
          && box.right <= container.right + 1
          && box.bottom <= container.bottom + 1;
        return [...grid.querySelectorAll(":scope > .kg-book-card:not(.kg-book-card--more)")]
          .flatMap((card, cardIndex) => {
            const cardBox = card.getBoundingClientRect();
            const title = card.querySelector(".kg-book-title");
            const purpose = card.querySelector(".kg-book-purpose");
            const titleBox = title.getBoundingClientRect();
            const purposeBox = purpose.getBoundingClientRect();
            const quizStars = card.querySelector(".kg-book-stars");
            const keepsShelfGeometry = cardBox.height >= 56
              && contains(gridBox, cardBox)
              && contains(cardBox, titleBox)
              && contains(cardBox, purposeBox);
            const retiredQuizStarsAbsent = quizStars === null;
            return keepsShelfGeometry && retiredQuizStarsAbsent
              ? []
              : [{
                  shelfIndex,
                  cardIndex,
                  title: title.textContent.trim(),
                  keepsShelfGeometry,
                  retiredQuizStarsAbsent,
                  card: { left: cardBox.left, top: cardBox.top, right: cardBox.right, bottom: cardBox.bottom },
                  titleBox: { left: titleBox.left, top: titleBox.top, right: titleBox.right, bottom: titleBox.bottom },
                  purposeBox: { left: purposeBox.left, top: purposeBox.top, right: purposeBox.right, bottom: purposeBox.bottom }
                }];
          });
      })
    ));
    expect(
      layoutFailures,
      `${viewport.id} preserves 56px shelf cards and keeps retired quiz stars absent: ${JSON.stringify(layoutFailures)}`
    ).toEqual([]);
  });
}

test("A3.6 Reading Library portrait discovery Tab order follows its visual order", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/preview/child-surfaces.html?surface=reading-library");
  const surface = page.locator('[data-child-surface="reading-library"]');
  await surface.getByRole("button", { name: "Find a book", exact: true }).press("Enter");
  const controls = surface.locator(".kg-book-discovery").locator("button, select, summary");
  expect(await controls.count()).toBeGreaterThan(7);
  const sequence = [];
  await controls.first().focus();
  for (let index = 0; index < await controls.count(); index += 1) {
    const control = controls.nth(index); await expect(control).toBeFocused();
    expect(await control.evaluate(element => element.getBoundingClientRect().height), "Every discovery control keeps its 56px touch target").toBeGreaterThanOrEqual(56);
    sequence.push(await control.evaluate(element => {
      const box = element.getBoundingClientRect();
      return { tag: element.tagName, name: element.getAttribute("aria-label") || element.textContent.trim(), tabIndex: element.tabIndex, left: box.left, top: box.top };
    }));
    if (index < await controls.count() - 1) await page.keyboard.press("Tab");
  }
  expect(sequence.filter(control => control.tabIndex > 0)).toEqual([]);
  expect(sequence.map(control => control.name)).toEqual(expect.arrayContaining(["Back to shelf", "About App levels A–H", "All books", "Read again", "Friends or topic"]));
  const visualRegressions = sequence.slice(1).flatMap((control, index) => {
    const previous = sequence[index];
    return control.top < previous.top - 4 || (Math.abs(control.top - previous.top) <= 4 && control.left < previous.left - 1) ? [{ previous, control }] : [];
  });
  expect(visualRegressions, `Tab order follows top-to-bottom, left-to-right visual order: ${JSON.stringify(sequence)}`).toEqual([]);
});

for (const viewport of [
  { id: "phone portrait", width: 320, height: 568 },
  { id: "tablet portrait", width: 768, height: 1024 }
]) {
  test(`A3.6 Reading Library focus fully reveals deliberate choices at ${viewport.id}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/preview/child-surfaces.html?surface=reading-library");
    const surface = page.locator('[data-child-surface="reading-library"]');
    await expectFocusedControlFullyRevealed(surface.getByRole("button", { name: "Find a book", exact: true }), `${viewport.id} discovery`);
    const cards = surface.locator(".kg-book-card");
    expect(await cards.count()).toBeGreaterThanOrEqual(1);
    for (const card of [cards.first(), cards.last()]) await expectFocusedControlFullyRevealed(card, `${viewport.id} book`);
    await surface.getByRole("button", { name: "Find a book", exact: true }).press("Enter");
    const modes = surface.getByRole("group", { name: "Choose books", exact: true }).getByRole("button");
    for (const mode of await modes.all()) await expectFocusedControlFullyRevealed(mode, `${viewport.id} discovery mode`);
  });
}

test("A3.6 Reading Library phone keyboard reveals every purpose and topic choice", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/preview/child-surfaces.html?surface=reading-library");
  await page.getByRole("button", { name: "Find a book", exact: true }).press("Enter");
  const modes = page.getByRole("group", { name: "Choose books", exact: true }).getByRole("button");
  await expect(modes).toHaveText(["Books for you", "All books", "Read again", "Read together"]);
  await modes.first().focus();
  for (let index = 0; index < await modes.count(); index += 1) {
    await expectFocusedControlFullyRevealed(modes.nth(index), `phone book purpose ${index + 1}`, { focusControl: false });
    if (index < await modes.count() - 1) await page.keyboard.press("Tab");
  }
  const topics = page.getByLabel("Friends or topic", { exact: true });
  await topics.focus(); await expect(topics).toBeFocused();
  const lastOption = await topics.locator("option").last().getAttribute("value");
  await topics.selectOption(lastOption); await expect(topics).toHaveValue(lastOption);
});

test("A3.6 Reading Library pointer activation preserves the chosen topic", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/preview/child-surfaces.html?surface=reading-library");
  await page.getByRole("button", { name: "Find a book", exact: true }).click();
  const topics = page.getByLabel("Friends or topic", { exact: true });
  await topics.selectOption("science-and-facts");
  await expect(topics).toHaveValue("science-and-facts");
  await page.getByRole("button", { name: "Back to shelf", exact: true }).click();
  await expect(page.locator(".kg-book-card").first()).toBeVisible();
  expect(await page.locator(".kg-book-card .kg-book-purpose").allTextContents()).not.toContain("Read it yourself");
});

for (const height of [780, 860, 901, 973, 974]) {
  test(`A3.6 Reading Library keeps ${height}px portrait-tablet shelves usable`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 768, height });
    await page.goto("/preview/child-surfaces.html?surface=reading-library");
    const surface = page.locator('[data-child-surface="reading-library"]');
    await expect(surface).toBeVisible();
    await expectVisibleImagesReady(page, `Reading Library at 768x${height}`);
    await page.evaluate(() => document.fonts?.ready);

    const state = `Reading Library at 768x${height}`;
    await expectLibraryPortraitShelves(surface, state);
    await expectLibraryBookCopyReadable(surface, state);
    await expectNoHorizontalOverflow(page, state);
    const shelfCards = surface.locator(".kg-shelf-grid > .kg-book-card");
    expect(await shelfCards.count(), `${state} visible book page`).toBe(3);
    await expectFocusedControlFullyRevealed(shelfCards.first(), `${state} first book`);
    await expectFocusedControlFullyRevealed(shelfCards.last(), `${state} last book`);
  });
}

test("A3.6 Phonics names Complete and Continue in the freely chosen alphabet", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/preview/child-surfaces.html?surface=phonics");
  const surface = page.locator('[data-child-surface="phonics"]');
  await expect(surface).toBeVisible();

  await expect(surface.getByRole("button", { name: "Letter A", exact: true })).toBeEnabled();

  await page.evaluate(({ version, roundCount }) => {
    window.localStorage.setItem(
      "lp_phonics_progress_child-surface-preview",
      // A legacy completed string represents one round, not a finished letter.
      JSON.stringify({ A: { v: 3, status: "completed", completions: Array.from({ length: roundCount }, (_, index) => ({
        id: `a11y-A-${index + 1}`, contentVersion: version, completedAt: "2026-09-20T00:00:00Z",
        steps: [1, 2, 3].map(practiceStep => ({ practiceRound: index + 1, practiceStep }))
      })) }, B: "inprogress" })
    );
    window.dispatchEvent(new CustomEvent("lp-progress-hydrated", {
      detail: { studentId: "child-surface-preview" }
    }));
  }, { version: LETTER_PRACTICE_VERSION, roundCount: LETTER_PRACTICE_ROUND_COUNT });


  await expect(surface.getByRole("button", { name: "Letter A, Complete", exact: true })).toBeVisible();
  await expect(surface.getByRole("button", { name: "Letter B, Continue", exact: true })).toBeVisible();
});

test("A3.6 Adventure Map guard rejects truncated tablet route names", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/preview/child-surfaces.html?surface=adventure-map");
  const surface = page.locator('[data-child-surface="adventure-map"]');
  await expect(surface).toBeVisible();
  const labels = surface.locator(".kg-map-card .kg-map-card-text strong");
  await expect(labels).toHaveCount(1);
  await page.addStyleTag({
    content: `
      [data-child-surface="adventure-map"] .kg-map-card {
        grid-template-columns: 38px minmax(0, 1fr) 28px !important;
      }
      [data-child-surface="adventure-map"] .kg-map-card-text strong {
        width: 80px !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
      }
    `
  });

  const failures = await readTabletMapDestinationLabelFailures(surface);
  expect(
    failures.map(failure => failure.text),
    `the guard detects the labels hidden by the old arrow track: ${JSON.stringify(failures)}`
  ).toEqual(["Carry on · Farm Gate"]);
});

test("A3.6 Adventure Map compact landscape keeps its wider title clear", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto("/preview/child-surfaces.html?surface=adventure-map");
  const surface = page.locator('[data-child-surface="adventure-map"]');
  await expect(surface).toBeVisible();
  await page.addStyleTag({
    content: `
      [data-child-surface="adventure-map"] [data-child-title] {
        font-family: ui-monospace, monospace !important;
        letter-spacing: 0.06em;
      }
    `
  });
  await expectVisibleImagesReady(page, "Adventure Map compact landscape");
  await page.evaluate(() => document.fonts?.ready);

  const geometry = await surface.evaluate(element => {
    const title = element.querySelector("[data-child-title]");
    const header = element.querySelector(".kg-atlas-heading");
    const speaker = element.querySelector(".kg-atlas-heading .kg-speaker");
    const toBox = node => {
      const box = node.getBoundingClientRect();
      return { left: box.left, top: box.top, right: box.right, bottom: box.bottom };
    };
    const titleBox = toBox(title);
    const headerBox = toBox(header);
    const speakerBox = toBox(speaker);
    const range = document.createRange();
    range.selectNodeContents(title);
    const textBoxes = [...range.getClientRects()].map(box => ({
      left: box.left,
      top: box.top,
      right: box.right,
      bottom: box.bottom
    }));
    const contains = (container, box) => box.left >= container.left - 1
      && box.top >= container.top - 1
      && box.right <= container.right + 1
      && box.bottom <= container.bottom + 1;
    return {
      text: title.textContent.trim(),
      title: {
        ...titleBox,
        clientWidth: title.clientWidth,
        scrollWidth: title.scrollWidth,
        clientHeight: title.clientHeight,
        scrollHeight: title.scrollHeight
      },
      header: headerBox,
      speaker: speakerBox,
      textBoxes,
      textInsideTitle: textBoxes.length > 0 && textBoxes.every(box => contains(titleBox, box)),
      textInsideHeader: textBoxes.length > 0 && textBoxes.every(box => contains(headerBox, box))
    };
  });
  expect(geometry.text).toBe("Adventure Map");
  expect(
    geometry.title.scrollWidth,
    `Adventure Map keeps its full wider title horizontally visible: ${JSON.stringify(geometry)}`
  ).toBeLessThanOrEqual(geometry.title.clientWidth + 1);
  expect(
    geometry.title.scrollHeight,
    `Adventure Map keeps its full wider title vertically visible: ${JSON.stringify(geometry)}`
  ).toBeLessThanOrEqual(geometry.title.clientHeight + 1);
  expect(
    geometry.textInsideTitle,
    `Adventure Map keeps every title fragment inside the title box: ${JSON.stringify(geometry)}`
  ).toBe(true);
  expect(
    geometry.textInsideHeader,
    `Adventure Map keeps every title fragment inside the compact header: ${JSON.stringify(geometry)}`
  ).toBe(true);
  expect(
    geometry.title.right,
    `Adventure Map separates its wider title from the speaker: ${JSON.stringify(geometry)}`
  ).toBeLessThanOrEqual(geometry.speaker.left - 4);
});

async function waitForWoodlandRenderer(page) {
  // Renderer setup uses the test's existing slow software-GL budget. Its title
  // mounts before GLBs finish; the post-boot UI assertions keep their ordinary
  // 10s budget. Genuine world snapshots supply this signal, never a mock ready.
  await page.waitForFunction(() => {
    const chapter = document.querySelector('[data-child-surface="sound-seekers"][data-sound-seekers-game="woodland"]');
    if (chapter?.querySelector('[role="dialog"][aria-label="Woodland loading help"]')) {
      throw new Error("Woodland renderer failed to load; the picture trail is not scene readiness");
    }
    const world = chapter?.querySelector(".world");
    return world?.hasAttribute("data-player-x")
      && world.hasAttribute("data-player-z")
      && Number.isFinite(Number(world.dataset.playerX))
      && Number.isFinite(Number(world.dataset.playerZ));
  });
}

async function openWoodlandEntrance(page) {
  await page.getByRole("button", { name: "Woodland Homecoming", exact: true }).click();
  await waitForWoodlandRenderer(page);
  const surface = page.locator('[data-child-surface="sound-seekers"]');
  await expect(surface.getByRole("heading", { name: "The lost little lights." })).toBeVisible();
  await expect(surface.getByRole("button", { name: "Let’s explore", exact: true })).toBeEnabled();
  return surface;
}

for (const profile of [
  { id: "tablet portrait", width: 768, height: 1024 },
  { id: "tablet landscape", width: 1024, height: 768 },
  { id: "laptop", width: 1280, height: 900 }
]) {
test(`A3.6 Sound Seekers woodland entrance remains reachable at ${profile.id}`, async ({ page }) => {
  test.slow(); // Real 3D assets use the headless software renderer.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: profile.width, height: profile.height });
  await page.goto("/preview/child-surfaces.html?surface=sound-seekers");
  const surface = await openWoodlandEntrance(page);
  await expect(surface.locator("[data-child-instruction]")).toBeVisible();
  await expect(surface.locator("[data-child-progress]")).toBeVisible();
  await expectPrimaryActionInInitialPane(surface, `Sound Seekers woodland at ${profile.id}`);
  await expectMinimumTargets(surface, `Sound Seekers woodland at ${profile.id}`);
  await expectNoHorizontalOverflow(page, `Sound Seekers woodland at ${profile.id}`);
});
}

test("A3.6 Sound Seekers woodland pause keeps focus inside its active dialog", async ({ page }) => {
  test.slow(); // Retain every focus assertion while software GL renders.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/preview/child-surfaces.html?surface=sound-seekers");
  const surface = await openWoodlandEntrance(page);
  await surface.getByRole("button", { name: "Let’s explore", exact: true }).click();
  const pause = page.getByRole("button", { name: "Pause adventure", exact: true });
  await pause.click();
  const dialog = page.getByRole("dialog", { name: "Adventure paused", exact: true });
  const resume = dialog.getByRole("button", { name: "Keep exploring", exact: true });
  await expect(resume).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("button", { name: "Save and leave", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(resume).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(pause).toBeFocused();
});

test("A3.6 Sound Seekers woodland setup waits for real assets and rejects scene failure", async ({ page }) => {
  test.slow(); // The same real software-GL startup budget as the entrance cases.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/preview/child-surfaces.html?surface=sound-seekers");
  let releaseModel;
  let observeModel;
  const heldModel = new Promise(resolve => { releaseModel = resolve; });
  const requestedModel = new Promise(resolve => { observeModel = resolve; });
  const modelUrl = url => url.pathname.endsWith("/clucky.glb") && !url.searchParams.has("import");
  await page.route(modelUrl, async route => {
    observeModel();
    await heldModel;
    await route.continue();
  });
  await page.getByRole("button", { name: "Woodland Homecoming", exact: true }).click();
  await requestedModel;
  const surface = page.locator('[data-child-surface="sound-seekers"]');
  let rendererReady = false;
  const startup = waitForWoodlandRenderer(page).then(() => { rendererReady = true; });
  await expect(surface.getByRole("button", { name: "Growing your woodland…", exact: true })).toBeDisabled();
  await expect(surface.locator(".world")).not.toHaveAttribute("data-player-x", /./);
  expect(rendererReady, "held real model cannot be mistaken for renderer readiness").toBe(false);
  releaseModel();
  await startup;
  await expect(surface.getByRole("button", { name: "Let’s explore", exact: true })).toBeEnabled();
  await expectPrimaryActionInInitialPane(surface, "real woodland model release");

  await page.unroute(modelUrl);
  await page.route(modelUrl, route => route.abort("failed"));
  await page.goto("/preview/child-surfaces.html?surface=sound-seekers");
  await expect(openWoodlandEntrance(page)).rejects.toThrow("Woodland renderer failed to load");
  await expect(page.getByRole("dialog", { name: "Woodland loading help", exact: true })).toBeVisible();
});

for (const keyboardViewport of STUDENT_SOFTWARE_KEYBOARD_VIEWPORTS) {
  test(`A3.6 student sign in remains usable with ${keyboardViewport.id}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/preview/child-surfaces.html?surface=student-login");
    const input = page.getByRole("textbox", { name: "Class code", exact: true });
    const go = page.getByRole("button", { name: "Go", exact: true });
    await input.focus();
    await page.setViewportSize({
      width: keyboardViewport.width,
      height: keyboardViewport.height
    });
    await input.scrollIntoViewIfNeeded();
    await expect(input).toBeInViewport();
    await go.scrollIntoViewIfNeeded();
    await expect(go).toBeInViewport();
    await expectPrimaryActionInInitialPane(
      page.locator('[data-child-surface="student-login"]'),
      keyboardViewport.id
    );
    await expectNoHorizontalOverflow(page, keyboardViewport.id);
    await expectMinimumTargets(
      page.locator('[data-child-surface="student-login"]'),
      keyboardViewport.id
    );
    await expect(page).toHaveScreenshot(`student-device-${keyboardViewport.id}.png`, {
      animations: "disabled",
      caret: "hide",
      fullPage: false,
      maxDiffPixelRatio: 0.01
    });
  });
}

async function installFullscreenMock(page) {
  await page.addInitScript(() => {
    // Arcade practice rounds deliberately vary in production. Give visual QA a
    // repeatable round so image diffs measure layout, not a different randomly
    // selected word picture and letter tray on every run.
    let randomState = 0x51f15e;
    Math.random = () => {
      randomState = (randomState * 1664525 + 1013904223) >>> 0;
      return randomState / 0x100000000;
    };
    let activeElement = null;
    window.__studentFullscreenHistory = [];
    Object.defineProperty(document, "fullscreenElement", {
      configurable: true,
      get: () => activeElement
    });
    HTMLElement.prototype.requestFullscreen = async function requestFullscreen() {
      activeElement = this;
      window.__studentFullscreenHistory.push({
        action: "enter",
        tag: this.tagName,
        className: this.className || ""
      });
      document.dispatchEvent(new Event("fullscreenchange"));
    };
    document.exitFullscreen = async () => {
      window.__studentFullscreenHistory.push({
        action: "exit",
        tag: activeElement?.tagName || "",
        className: activeElement?.className || ""
      });
      activeElement = null;
      document.dispatchEvent(new Event("fullscreenchange"));
    };
  });
}

async function expectFullscreenHistory(page, expectedActions, state) {
  await expect.poll(() => page.evaluate(() =>
    window.__studentFullscreenHistory.map(item => item.action)
  ), `${state} fullscreen history`).toEqual(expectedActions);
}

function collectFullscreenErrors(page) {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    // The isolated preview intentionally has no hosted Supabase credentials.
    if (
      message.type() === "error"
      && !message.text().startsWith("[Literacy Guide] Supabase frontend environment is MISSING")
    ) {
      errors.push(message.text());
    }
  });
  return errors;
}

for (const profileId of STUDENT_FULLSCREEN_DEVICE_IDS) {
  const profile = STUDENT_DEVICE_PROFILES.find(candidate => candidate.id === profileId);
  test(`A3.6 fullscreen transitions work at ${profile.id}`, async ({ page }) => {
    test.setTimeout(90_000);
    const errors = collectFullscreenErrors(page);
    await installFullscreenMock(page);
    await page.setViewportSize({ width: profile.width, height: profile.height });
    await page.emulateMedia({ reducedMotion: "reduce" });

    await page.goto("/preview/game-overlay.html?game=cvc-word-builder");
    const game = page.getByRole("dialog", { name: "CVC Word Builder", exact: true });
    await expect(game).toBeVisible();
    const workshop = game.locator('[data-building-game="workshop"]');
    await expect(workshop).toHaveAttribute("data-target", "box");
    await expect(workshop.locator("header").getByText("Where can we put our toys?", { exact: true })).toBeVisible();
    await expect(workshop.getByRole("button", { name: /^Change helper, now / })).toBeVisible();
    await expect(workshop.locator("header").getByText("Pick just the first sound.", { exact: true })).toBeVisible();
    const answer = await workshop.getAttribute("data-target");
    expect(answer).toMatch(/^[a-z]+$/);
    const picture = workshop.locator(".pb-picture-card img");
    await expect(picture).toHaveAccessibleName(/\S/);
    const printedAnswer = new RegExp("\\b" + answer + "\\b", "i");
    await expect(picture).not.toHaveAccessibleName(printedAnswer);
    await expect(workshop).not.toContainText(printedAnswer);
    await expect(workshop.getByRole("button", { name: "Hear target word" })).toBeVisible();
    const titleFit = await game.locator(".lg-game-title-chip strong").evaluate(element => ({
      width: element.clientWidth, textWidth: element.scrollWidth,
      height: element.clientHeight, textHeight: element.scrollHeight
    }));
    expect(titleFit.textWidth, `${profile.id} keeps the complete game name visible`).toBeLessThanOrEqual(titleFit.width);
    expect(titleFit.textHeight, `${profile.id} keeps every game-name line visible`).toBeLessThanOrEqual(titleFit.height);
    await expectVisibleImagesReady(page, `${profile.id} fullscreen game`);
    await expectFullscreenHistory(page, ["enter"], `${profile.id} game enter`);
    await expectNoHorizontalOverflow(page, `${profile.id} fullscreen game`);
    await expectMinimumTargets(game, `${profile.id} fullscreen game`);
    await expect(page).toHaveScreenshot(`student-device-fullscreen-game-${profile.id}.png`, {
      animations: "disabled",
      caret: "hide",
      fullPage: false,
      maxDiffPixelRatio: 0.01
    });
    await game.getByRole("button", { name: "Pause CVC Word Builder", exact: true }).click();
    const paused = page.getByRole("dialog", { name: "CVC Word Builder paused", exact: true });
    await expect(paused).toBeVisible();
    await expect(paused.getByRole("button", { name: "Resume game", exact: true })).toBeFocused();
    await expectFullscreenHistory(page, ["enter"], `${profile.id} pause preserves fullscreen`);
    await expectNoHorizontalOverflow(page, `${profile.id} paused fullscreen game`);
    await expectMinimumTargets(paused, `${profile.id} paused fullscreen game`);
    await paused.getByRole("button", { name: "Resume game", exact: true }).click();
    await expect(paused).not.toBeVisible();
    await page.keyboard.press("Escape");
    const quit = page.getByRole("alertdialog", { name: "Quit CVC Word Builder", exact: true });
    await expect(quit).toBeVisible();
    await quit.getByRole("button", { name: "Leave", exact: true }).click();
    await expectFullscreenHistory(page, ["enter", "exit"], `${profile.id} game exit`);

    await page.goto("/preview/guided-reading-preview.html?book=level-c-nonfiction-01-bees");
    const readerControls = page.getByRole("group", { name: "Reader view controls" });
    await expectFullscreenHistory(page, ["enter"], `${profile.id} reader enter`);
    const reader = page.locator(".guided-reader-shell");
    await expect(reader).toHaveClass(/fullscreen/);
    await expectVisibleImagesReady(page, `${profile.id} fullscreen reader`);
    await expectNoHorizontalOverflow(page, `${profile.id} fullscreen reader`);
    await expectMinimumTargets(reader, `${profile.id} fullscreen reader`);
    const readingText = reader.locator(".guided-page-text");
    const readingOverflow = await readingText.evaluate(element => ({
      needsScroll: element.scrollHeight > element.clientHeight + 1,
      overflowY: getComputedStyle(element).overflowY
    }));
    if (readingOverflow.needsScroll) {
      expect(
        ["auto", "scroll"].includes(readingOverflow.overflowY),
        `${profile.id} fullscreen reader keeps every word reachable`
      ).toBe(true);
      const lastWord = readingText.locator(".guided-word").last();
      await lastWord.scrollIntoViewIfNeeded();
      await expect(lastWord).toBeInViewport();
      await lastWord.evaluate(element => {
        let ancestor = element.parentElement;
        while (ancestor) {
          ancestor.scrollTop = 0;
          ancestor.scrollLeft = 0;
          ancestor = ancestor.parentElement;
        }
        window.scrollTo(0, 0);
      });
    }
    await expect(page).toHaveScreenshot(`student-device-fullscreen-reader-${profile.id}.png`, {
      animations: "disabled",
      caret: "hide",
      fullPage: false,
      maxDiffPixelRatio: 0.01
    });
    await readerControls.getByRole("button", { name: "Back to Books", exact: true }).click();
    await expectFullscreenHistory(page, ["enter", "exit"], `${profile.id} reader exit`);
    expect(errors, `${profile.id} fullscreen flows have no runtime errors`).toEqual([]);
  });

  test(`A3.6 Story Quest fullscreen transitions work at ${profile.id}`, async ({ page }) => {
    test.setTimeout(75_000);
    const errors = collectFullscreenErrors(page);
    await installFullscreenMock(page);
    await page.setViewportSize({ width: profile.width, height: profile.height });
    await page.emulateMedia({ reducedMotion: "reduce" });

    await page.goto("/preview/child-surfaces.html?surface=story-quests");
    await page.locator('[data-child-surface="story-quests"] [data-child-primary]').click();
    const story = page.locator(".story-quest-reader");
    await expect(story).toBeVisible();
    await story.locator("summary", { hasText: "More" }).click();
    await story.getByRole("button", { name: "Full screen", exact: true }).click();
    await expectFullscreenHistory(page, ["enter"], `${profile.id} story enter`);
    await expect(story).toHaveClass(/fullscreen/);
    await showStoryQuestReaderPane(story, "Picture");
    await expectRequiredImageReady(page, story.locator(".story-quest-image"), `${profile.id} fullscreen story`);
    await expectVisibleImagesReady(page, `${profile.id} fullscreen story`);
    await expectNoHorizontalOverflow(page, `${profile.id} fullscreen story`);
    await expectMinimumTargets(story, `${profile.id} fullscreen story`);
    await expect(page).toHaveScreenshot(`student-device-fullscreen-story-${profile.id}.png`, {
      animations: "disabled",
      caret: "hide",
      fullPage: false,
      maxDiffPixelRatio: 0.01
    });
    await story.locator("summary", { hasText: "More" }).click();
    await story.getByRole("button", { name: "Exit full screen", exact: true }).click();
    await expectFullscreenHistory(page, ["enter", "exit"], `${profile.id} story exit`);
    expect(errors, `${profile.id} fullscreen flows have no runtime errors`).toEqual([]);
  });
}

test("A3.6 Story Quest fullscreen falls back to the available phone viewport", async ({ page }) => {
  test.setTimeout(75_000);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() => {
    HTMLElement.prototype.requestFullscreen = () => Promise.reject(new Error("Fullscreen unavailable"));
  });
  await page.goto("/preview/child-surfaces.html?surface=story-quests", { waitUntil: "domcontentloaded" });
  await page.locator('[data-child-surface="story-quests"] [data-child-primary]').click();
  const reader = page.locator(".story-quest-reader");
  const more = reader.locator('summary[aria-label="More story controls"]');
  await more.click();
  await reader.getByRole("button", { name: "Full screen", exact: true }).click();
  await expect(page.locator(".story-quest-immersive-reader .story-quest-reader")).toBeVisible();
  await showStoryQuestReaderPane(reader, "Picture");
  await expectRequiredImageReady(page, reader.locator(".story-quest-image"), "Story Quest fullscreen fallback");
  await showStoryQuestReaderPane(reader, "Read");
  await expect(reader.getByRole("button", { name: "Hear the story", exact: true })).toBeInViewport({ ratio: 1 });
  await showStoryQuestReaderPane(reader, "Choose");
  const choice = reader.getByRole("button", { name: "Search the mud", exact: true });
  await expect(choice).toBeInViewport({ ratio: 1 });
  await more.click();
  await reader.getByRole("button", { name: "Exit full screen", exact: true }).click();
  await expect(reader).not.toHaveClass(/fullscreen/);
  await expect(choice).toBeInViewport({ ratio: 1 });
});

import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { TRANSFER_MISSIONS } from "../../src/content/transfer/transferMissionRegistry.js";
import { createTransferEvidencePayload } from "../../src/utils/transfer/scoreTransferEvidence.js";

test("teacher observations show first choices, modelled corrections and recording requests for the exact version", async () => {
  const vite = await createServer({
    appType: "custom", logLevel: "silent", server: { middlewareMode: true }, optimizeDeps: { noDiscovery: true }
  });
  try {
    const { TransferEvidencePanel } = await vite.ssrLoadModule("/src/components/teacher/transfer/TransferEvidencePanel.jsx");
    const render = evidence => renderToStaticMarkup(React.createElement(TransferEvidencePanel, { evidence }));
    const mission = TRANSFER_MISSIONS[3];
    const evidence = createTransferEvidencePayload({
      mission,
      mechanicRehearsalCompleted: true,
      itemResults: mission.items.map((item, index) => ({
        itemId: item.id, response: item.answer, firstResponse: index === 0 ? "ch" : item.answer,
        wordCueRequested: index === 2
      }))
    });
    const html = render([evidence]);
    assert.match(html, /Digraphs/);
    assert.match(html, /2 of 3 correct on the first try. 1 corrected with help/);
    assert.match(html, /Word audio requested on 1 of 3 items/);
    assert.match(html, /shop<\/strong>, the first choice was “ch”/);
    assert.match(html, /do not change mastery/);
    for (const prior of [
      { ...evidence, contentVersion: "transfer-v2-2026.08" },
      { ...evidence, itemResults: [{ state: "correct", response: "sh" }] },
      { ...evidence, itemResults: null }
    ]) {
      const old = render([prior]);
      assert.match(old, /First choices unavailable/);
      assert.doesNotMatch(old, /shop|correct on the first try|Invalid Date/);
    }
    assert.match(render([]), /No transfer samples yet/);
  } finally {
    await vite.close();
  }
});

import assert from "node:assert/strict";
import test from "node:test";
import { openHtmlDocument } from "../../src/utils/openHtmlDocument.js";

function installBrowserHarness({ blocked = false } = {}) {
  const originalWindow = globalThis.window;
  const originalUrl = globalThis.URL;
  const calls = {
    opened: [],
    revoked: [],
    replaced: [],
    closed: 0,
    focused: 0,
    printed: 0
  };
  let loadHandler = null;
  let urlCount = 0;
  const openedWindow = {
    closed: false,
    document: { URL: "about:blank", readyState: "complete" },
    location: {
      href: "",
      replace(url) {
        calls.replaced.push(url);
        this.href = url;
        // Navigation discards listeners registered on the initial blank window.
        loadHandler = null;
        openedWindow.document = { URL: url, readyState: "loading", fonts: { ready: Promise.resolve() } };
      }
    },
    addEventListener(type, handler) {
      if (type === "load") loadHandler = handler;
    },
    removeEventListener(type, handler) {
      if (type === "load" && loadHandler === handler) loadHandler = null;
    },
    close() {
      calls.closed += 1;
    },
    focus() {
      calls.focused += 1;
    },
    print() {
      calls.printed += 1;
    }
  };

  globalThis.URL = {
    createObjectURL() {
      urlCount += 1;
      return urlCount === 1 ? "blob:literacy-path-print" : `blob:literacy-path-print-${urlCount}`;
    },
    revokeObjectURL(url) {
      calls.revoked.push(url);
    }
  };
  globalThis.window = {
    open(...args) {
      calls.opened.push(args);
      if (blocked) return null;
      if (args[0] !== "about:blank") openedWindow.location.replace(args[0]);
      return openedWindow;
    },
    setTimeout(callback) {
      return setImmediate(callback);
    }
  };

  return {
    calls,
    fireLoad() {
      // An already open named window loses its old listeners on navigation.
      if (calls.opened.length > 1) loadHandler = null;
      openedWindow.document.readyState = "complete";
      loadHandler?.();
    },
    restore() {
      globalThis.window = originalWindow;
      globalThis.URL = originalUrl;
    }
  };
}

test("reusing a named popup prints each complete document once and revokes both URLs", async () => {
  const harness = installBrowserHarness();
  try {
    const result = openHtmlDocument({
      html: "<!doctype html><title>Safe print</title>",
      name: "lp-print-test",
      features: "width=900,height=700",
      autoPrint: true
    });

    assert.equal(result.ok, true);
    assert.deepEqual(harness.calls.opened[0], [
      "blob:literacy-path-print",
      "lp-print-test",
      "width=900,height=700"
    ]);
    harness.fireLoad();
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(harness.calls.revoked, ["blob:literacy-path-print"]);
    assert.equal(harness.calls.focused, 1);
    assert.equal(harness.calls.printed, 1);
    const next = openHtmlDocument({ html: "<title>Next pack</title>", name: "lp-print-test", autoPrint: true });
    assert.equal(next.window, result.window);
    assert.notEqual(harness.calls.opened[1][0], harness.calls.opened[0][0]);
    assert.equal(harness.calls.printed, 1);
    harness.fireLoad();
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(harness.calls.revoked, harness.calls.opened.map(([url]) => url));
    assert.equal(harness.calls.printed, 2);
  } finally {
    harness.restore();
  }
});

test("a blocked print dialog leaves the document open for manual printing", async () => {
  const harness = installBrowserHarness();
  try {
    const result = openHtmlDocument({ html: "<title>Manual print</title>", autoPrint: true });
    result.window.print = () => { throw new Error("Print blocked"); };
    harness.fireLoad();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(harness.calls.closed, 0);
    assert.deepEqual(harness.calls.revoked, [harness.calls.opened[0][0]]);
  } finally {
    harness.restore();
  }
});

test("ordinary presentation windows open immediately without printing", () => {
  const harness = installBrowserHarness();
  try {
    const result = openHtmlDocument({ html: "<title>Presentation</title>", name: "lp-present", keepUrlWhenBlocked: true });
    assert.equal(result.ok, true);
    assert.deepEqual(harness.calls.revoked, []);
    harness.fireLoad();
    assert.deepEqual(harness.calls.revoked, [harness.calls.opened[0][0]]);
    assert.equal(harness.calls.printed, 0);
    assert.equal(harness.calls.focused, 0);
  } finally {
    harness.restore();
  }
});

test("deferred print preparation opens synchronously then prints the finished document", async () => {
  const harness = installBrowserHarness();
  try {
    const result = openHtmlDocument({
      prepareHtml: async () => "<!doctype html><title>Pictures embedded</title>",
      name: "lp-deferred-print",
      features: "width=900,height=700",
      autoPrint: true
    });

    assert.equal(result.ok, true);
    assert.deepEqual(harness.calls.opened[0], [
      "about:blank",
      "lp-deferred-print",
      "width=900,height=700"
    ]);
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(harness.calls.replaced, ["blob:literacy-path-print"]);
    assert.equal(harness.calls.printed, 0);
    harness.fireLoad();
    await result.ready;
    harness.fireLoad();
    assert.deepEqual(harness.calls.revoked, ["blob:literacy-path-print"]);
    assert.equal(harness.calls.focused, 1);
    assert.equal(harness.calls.printed, 1);
  } finally {
    harness.restore();
  }
});

test("blocked deferred prints never start preparation", () => {
  const harness = installBrowserHarness({ blocked: true });
  try {
    const result = openHtmlDocument({ autoPrint: true, prepareHtml: () => assert.fail("popup was blocked") });
    assert.equal(result.ok, false);
    assert.equal(result.ready, null);
    assert.deepEqual(harness.calls.replaced, []);
    assert.equal(harness.calls.printed, 0);
  } finally {
    harness.restore();
  }
});

test("a failed preparation closes the blank popup without printing", async () => {
  const harness = installBrowserHarness();
  try {
    const result = openHtmlDocument({ autoPrint: true, prepareHtml: async () => { throw new Error("picture unavailable"); } });
    await assert.rejects(result.ready, /picture unavailable/);
    assert.equal(harness.calls.closed, 1);
    assert.deepEqual(harness.calls.replaced, []);
    assert.equal(harness.calls.printed, 0);
  } finally {
    harness.restore();
  }
});

test("closing a deferred popup mid-load rejects and releases its URL", async () => {
  const harness = installBrowserHarness();
  try {
    const result = openHtmlDocument({ autoPrint: true, prepareHtml: async () => "<title>Worksheets</title>" });
    await new Promise(resolve => setImmediate(resolve));
    result.window.closed = true;
    await assert.rejects(result.ready, /closed before it was ready/);
    assert.deepEqual(harness.calls.revoked, ["blob:literacy-path-print"]);
    assert.equal(harness.calls.printed, 0);
  } finally {
    harness.restore();
  }
});

test("a blocked ordinary print popup revokes its unused Blob URL", () => {
  const harness = installBrowserHarness({ blocked: true });
  try {
    const result = openHtmlDocument({
      html: "<!doctype html><title>Blocked</title>",
      name: "lp-blocked",
      features: ""
    });
    assert.deepEqual(result, { ok: false, url: "", window: null });
    assert.deepEqual(harness.calls.revoked, ["blob:literacy-path-print"]);
  } finally {
    harness.restore();
  }
});

test("a blocked presentation keeps a direct Blob URL for a real fallback link", () => {
  const harness = installBrowserHarness({ blocked: true });
  try {
    const result = openHtmlDocument({
      html: "<!doctype html><title>Presentation</title>",
      name: "lp-present",
      features: "",
      keepUrlWhenBlocked: true
    });
    assert.equal(result.ok, false);
    assert.equal(result.url, "blob:literacy-path-print");
    assert.equal(result.window, null);
    assert.deepEqual(harness.calls.revoked, []);
  } finally {
    harness.restore();
  }
});

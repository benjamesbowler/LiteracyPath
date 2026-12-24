function makeHtmlUrl(html) {
  return URL.createObjectURL(new Blob([html], { type: "text/html" }));
}

function safelyRevoke(url) {
  try {
    URL.revokeObjectURL(url);
  } catch {
    // The document is already loaded; revocation is best-effort cleanup.
  }
}

async function finishPrintDocument(popup, url, autoPrint) {
  // Navigation replaces the blank or previously printed Window and its load
  // listeners. Only act on this request's final document, from the opener.
  const deadline = Date.now() + 30_000;
  while (!popup.closed) {
    const doc = popup.document;
    if (doc.URL === url && doc.readyState === "complete") {
      if (autoPrint) {
        await doc.fonts.ready;
        if (popup.closed || popup.document !== doc) throw new Error("The print document is no longer open.");
        popup.focus();
        popup.print();
      }
      return true;
    }
    if (Date.now() >= deadline) throw new Error("The print document did not finish loading.");
    await new Promise(resolve => window.setTimeout(resolve, 50));
  }
  throw new Error("The print window was closed before it was ready.");
}

export function openHtmlDocument({
  html,
  prepareHtml,
  name,
  features,
  autoPrint = false,
  keepUrlWhenBlocked = false
}) {
  if (typeof window === "undefined") {
    return { ok: false, url: "", window: null };
  }

  let url = "";
  try {
    if (typeof prepareHtml === "function") {
      // Open the window while we are still inside the user's click. Waiting for
      // images before window.open() would cause browsers to treat the finished
      // print surface as an unsolicited popup and block it.
      const openedWindow = window.open("about:blank", name, features);
      if (!openedWindow) return { ok: false, url: "", window: null, ready: null };

      const ready = Promise.resolve()
        .then(() => prepareHtml())
        .then(preparedHtml => {
          if (openedWindow.closed) throw new Error("The print window was closed before it was ready.");
          url = makeHtmlUrl(preparedHtml);
          openedWindow.location.replace(url);
          return finishPrintDocument(openedWindow, url, autoPrint);
        })
        .catch(error => {
          try {
            if (["about:blank", url].includes(openedWindow.document.URL)) openedWindow.close();
          } catch { /* best-effort cleanup */ }
          throw error;
        })
        .finally(() => {
          if (url) safelyRevoke(url);
        });

      return { ok: true, url: "", window: openedWindow, ready };
    }

    url = makeHtmlUrl(html);
    const openedWindow = window.open(url, name, features);
    if (!openedWindow) {
      if (keepUrlWhenBlocked) return { ok: false, url, window: null };
      safelyRevoke(url);
      return { ok: false, url: "", window: null };
    }

    if (autoPrint) {
      // Direct callers use the synchronous open result. Leave the document
      // available for manual printing if the browser blocks the print dialog.
      void finishPrintDocument(openedWindow, url, true)
        .catch(() => {})
        .finally(() => safelyRevoke(url));
    } else {
      openedWindow.addEventListener("load", () => safelyRevoke(url), { once: true });
    }
    return { ok: true, url: "", window: openedWindow };
  } catch {
    if (url) safelyRevoke(url);
    return { ok: false, url: "", window: null };
  }
}

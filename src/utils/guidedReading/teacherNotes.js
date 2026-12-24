export function guidedReadingWholeBookNoteDate(record) {
  return record?.wholeBookNoteUpdatedAt || record?.wholeBookNoteAt || record?.noteUpdatedAt || "";
}

// Preserve an explicit unknown date when an undated legacy note gets a new word mark.
export function guidedReadingPageNoteDate(page) {
  return page.noteUpdatedAt ?? (page.noteAt || page.updatedAt || "");
}

// Page records use zero-based keys. Visiting a page alone need not create one.
export function guidedReadingPageNotes(pages) {
  return Object.entries(pages || {}).flatMap(([key, page]) => {
    const note = String(page?.note || "");
    const index = Number(key);
    if (!note.trim() || !Number.isSafeInteger(index) || index < 0) return [];
    return [{
      page: index + 1,
      note,
      date: guidedReadingPageNoteDate(page)
    }];
  });
}

export function localDateKey(date = new Date()) {
  // A date-only input already names a day. JavaScript otherwise parses it at
  // midnight UTC, which moves it to yesterday west of Greenwich.
  const dateOnly = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date);
  const value = date instanceof Date ? date : new Date(dateOnly ? date + "T12:00:00" : date);
  if (!Number.isFinite(value.getTime())) return "";
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  const key = `${year}-${month}-${day}`;
  return dateOnly && date !== key ? "" : key;
}

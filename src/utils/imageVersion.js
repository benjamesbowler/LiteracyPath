// Delivery identity only. Catalogue paths and shared QA IDs remain canonical.
export function withImageVersion(src = '', revisions) {
  if (!src.startsWith('/') || src.startsWith('//')) return src;
  const pathname = src.split(/[?#]/, 1)[0];
  const revision = revisions[pathname];
  if (!revision) return src;
  const url = new URL(src, 'https://literacy.guide');
  url.searchParams.set('v', revision);
  return url.pathname + url.search + url.hash;
}

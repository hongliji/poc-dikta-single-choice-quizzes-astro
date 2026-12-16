/**
 * Prefix an internal site path with Astro's configured BASE_URL
 * so links and assets work both locally (/) and on GitHub Pages (/<repo>/).
 */
export function withBase(path = ''): string {
  const rawBase = import.meta.env.BASE_URL || '/';
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const normalizedPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${normalizedPath}`;
}

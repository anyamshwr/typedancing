/**
 * Shared, client-safe configuration.
 * NOTE: nothing secret here — only NEXT_PUBLIC_* values that are safe in the browser.
 */

// Must match next.config.ts `basePath`. Empty in local dev, "/typedancing" in prod.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Build an absolute-from-root URL that respects the deployment basePath.
 * Next.js auto-prefixes <Link>/router and assets, but NOT raw fetch() calls,
 * so always wrap client-side fetch paths with this.
 */
export function appUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_PATH}${clean}`;
}

const NO_CACHE_PREFIXES = ["/admin", "/auth"];

export const ADMIN_NO_CACHE_CONTROL = "no-store, no-cache, must-revalidate, private";

export function isNoCachePath(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  return NO_CACHE_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
  );
}

export function withNoCacheHeaders(response: Response, pathname: string): Response {
  if (!isNoCachePath(pathname)) return response;

  const headers = new Headers(response.headers);
  headers.set("Cache-Control", ADMIN_NO_CACHE_CONTROL);
  headers.set("Pragma", "no-cache");
  headers.set("Expires", "0");
  headers.set("X-Robots-Tag", "noindex, nofollow");

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function applyAdminNoCacheHeaders(request: Request, response: Response): Response {
  try {
    const pathname = new URL(request.url).pathname;
    return withNoCacheHeaders(response, pathname);
  } catch {
    return response;
  }
}

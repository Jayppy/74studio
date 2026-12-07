import { describe, expect, it } from "vitest";
import {
  ADMIN_NO_CACHE_CONTROL,
  applyAdminNoCacheHeaders,
  isNoCachePath,
  withNoCacheHeaders,
} from "../lib/cache-headers";

describe("admin and auth anti-cache headers", () => {
  it("matches /admin and /auth paths without affecting public pages", () => {
    expect(isNoCachePath("/admin")).toBe(true);
    expect(isNoCachePath("/admin/settings")).toBe(true);
    expect(isNoCachePath("/auth")).toBe(true);
    expect(isNoCachePath("/auth/callback")).toBe(true);
    expect(isNoCachePath("/")).toBe(false);
    expect(isNoCachePath("/blog")).toBe(false);
    expect(isNoCachePath("/pricing")).toBe(false);
  });

  it("sets strict no-store Cache-Control headers on /admin and /auth", () => {
    const res = withNoCacheHeaders(new Response("<html></html>"), "/admin");
    expect(res.headers.get("Cache-Control")).toBe(ADMIN_NO_CACHE_CONTROL);
    expect(res.headers.get("Pragma")).toBe("no-cache");
    expect(res.headers.get("Expires")).toBe("0");

    const req = new Request("https://74-studio.com/admin");
    const wrapped = applyAdminNoCacheHeaders(
      req,
      new Response("ok", { headers: { "Cache-Control": "public, max-age=3600" } }),
    );
    expect(wrapped.headers.get("Cache-Control")).toBe(ADMIN_NO_CACHE_CONTROL);
  });

  it("leaves public route Cache-Control untouched", () => {
    const original = new Response("ok", { headers: { "Cache-Control": "public, max-age=60" } });
    const req = new Request("https://74-studio.com/video-editing");
    const wrapped = applyAdminNoCacheHeaders(req, original);
    expect(wrapped.headers.get("Cache-Control")).toBe("public, max-age=60");
    expect(wrapped.headers.get("Pragma")).toBeNull();
  });
});

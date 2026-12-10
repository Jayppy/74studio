import { describe, expect, it } from "vitest";
import { extractErrorMessage } from "@/lib/errors";

describe("extractErrorMessage", () => {
  it("returns Error.message when given an Error instance", () => {
    expect(extractErrorMessage(new Error("Sync blocked by permissions"), "fallback")).toBe(
      "Sync blocked by permissions",
    );
  });

  it("extracts PostgREST plain-object message, details, hint, and code", () => {
    expect(
      extractErrorMessage(
        {
          message: "permission denied for table pricing_settings",
          details: null,
          hint: "Grant INSERT or use service_role",
          code: "42501",
        },
        "fallback",
      ),
    ).toBe(
      "permission denied for table pricing_settings — Grant INSERT or use service_role — code 42501",
    );
  });

  it("returns non-empty string errors", () => {
    expect(extractErrorMessage("Forbidden", "fallback")).toBe("Forbidden");
  });

  it("returns fallback when error is null, undefined, or empty object", () => {
    expect(extractErrorMessage(null, "fallback")).toBe("fallback");
    expect(extractErrorMessage(undefined, "fallback")).toBe("fallback");
    expect(extractErrorMessage({ message: "   " }, "fallback")).toBe("fallback");
  });
});

export function extractErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  if (typeof error === "string" && error.trim()) return error;
  if (error && typeof error === "object") {
    const obj = error as Record<string, unknown>;
    const msg = typeof obj["message"] === "string" ? obj["message"].trim() : "";
    const details = typeof obj["details"] === "string" ? obj["details"].trim() : "";
    const hint = typeof obj["hint"] === "string" ? obj["hint"].trim() : "";
    const code = typeof obj["code"] === "string" ? obj["code"].trim() : "";
    const parts = [msg, details, hint, code ? `code ${code}` : ""].filter(Boolean);
    if (parts.length) return parts.join(" — ");
  }
  return fallback;
}

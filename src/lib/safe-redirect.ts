/** Only allow same-site relative paths as post-login destinations. */
export function safeRedirect(value: unknown, fallback = "/"): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  if ([...value].some((ch) => ch.charCodeAt(0) < 32)) return fallback;
  if (value === "/login" || value.startsWith("/login?")) return fallback;
  return value;
}

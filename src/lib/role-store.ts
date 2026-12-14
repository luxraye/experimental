const KEY = "lg-active-role";

export function readStoredRole(): string | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function writeStoredRole(role: string): void {
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(KEY, role);
  } catch {
    /* storage blocked: role simply falls back to the page default */
  }
}

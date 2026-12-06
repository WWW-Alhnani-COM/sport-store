const ADMIN_SESSION_KEY = "sport-store-admin-key";

export function getAdminSession(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(ADMIN_SESSION_KEY);
}

export function saveAdminSession(token: string): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(ADMIN_SESSION_KEY, token);
}

export function clearAdminSession(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
}

export async function adminFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const token = getAdminSession();
  if (!token) {
    if (typeof window !== "undefined") window.location.replace("/admin/login");
    throw new Error("Admin session is unavailable. Please sign in again.");
  }

  const headers = new Headers(init.headers);
  headers.set("X-Admin-Key", token);
  const response = await fetch(input, { ...init, headers, cache: init.cache ?? "no-store" });

  if (response.status === 401 || response.status === 403) {
    clearAdminSession();
    if (typeof window !== "undefined") window.location.replace("/admin/login");
  }
  return response;
}

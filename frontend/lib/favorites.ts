import { customerRequest, getCustomerToken } from "./customer-session";

export type Favorite = { id: string; slug: string; name: string; nameAr?: string | null; imageUrl?: string | null; price: number; currency: string };
const KEY = "sport-store-favorites";

export function readFavorites(): Favorite[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) || "[]") as Favorite[]; } catch { return []; }
}

function writeFavorites(rows: Favorite[]) {
  localStorage.setItem(KEY, JSON.stringify(rows));
  window.dispatchEvent(new Event("sport-store-favorites-updated"));
}

export function toggleFavorite(item: Favorite): Favorite[] {
  const rows = readFavorites();
  const exists = rows.some(x => x.id === item.id);
  const next = exists ? rows.filter(x => x.id !== item.id) : [...rows, item];
  writeFavorites(next);
  if (getCustomerToken()) {
    const request = exists
      ? customerRequest<void>(`/api/v1/account/favorites/${item.id}`, { method: "DELETE" })
      : customerRequest<void>(`/api/v1/account/favorites/${item.id}`, { method: "POST" });
    void request.catch(() => undefined);
  }
  return next;
}

export function isFavorite(id: string) {
  return readFavorites().some(x => x.id === id);
}

export async function syncFavorites(): Promise<Favorite[]> {
  const local = readFavorites();
  if (!getCustomerToken()) return local;
  try {
    const remote = await customerRequest<Favorite[]>("/api/v1/account/favorites");
    const remoteIds = new Set(remote.map(x => x.id));
    for (const item of local) {
      if (!remoteIds.has(item.id)) {
        await customerRequest<void>(`/api/v1/account/favorites/${item.id}`, { method: "POST" }).catch(() => undefined);
      }
    }
    const merged = await customerRequest<Favorite[]>("/api/v1/account/favorites");
    writeFavorites(merged);
    return merged;
  } catch {
    return local;
  }
}

/** The key and the id form are from the old site. A change would lose the favorites that people saved. */
export const FAVORITES_KEY = "park-scout-favorites";

export const favoriteId = (slug: string) => `parks/parks/${slug}/index.md`;

type ReadableStorage = Pick<Storage, "getItem">;
type WritableStorage = Pick<Storage, "getItem" | "setItem">;

export function readFavorites(storage: ReadableStorage): string[] {
  try {
    const value: unknown = JSON.parse(storage.getItem(FAVORITES_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

/** Adds or removes the park. Returns true when the park is now a favorite. */
export function toggleFavorite(storage: WritableStorage, slug: string): boolean {
  const id = favoriteId(slug);
  const favorites = readFavorites(storage);
  const saved = favorites.includes(id);
  storage.setItem(
    FAVORITES_KEY,
    JSON.stringify(saved ? favorites.filter((favorite) => favorite !== id) : [...favorites, id]),
  );
  return !saved;
}

import { HeartMinus, HeartPlus } from "lucide-react";
import { useState } from "react";
import { button } from "../../lib/classes.ts";
import { favoriteId, readFavorites, toggleFavorite } from "../../lib/favorites.ts";

export default function SaveButton({ slug }: { slug: string }) {
  const [saved, setSaved] = useState(() => readFavorites(localStorage).includes(favoriteId(slug)));
  const Icon = saved ? HeartMinus : HeartPlus;
  return (
    <button
      type="button"
      aria-pressed={saved}
      className={`${button("plain")} ${saved ? "text-red-500" : ""}`}
      onClick={() => setSaved(toggleFavorite(localStorage, slug))}
    >
      <Icon className="shrink-0 size-5" />
      Save
    </button>
  );
}

import { HeartMinus, HeartPlus } from "lucide-react";
import { useState } from "react";
import { favoriteId, readFavorites, toggleFavorite } from "../../lib/favorites.ts";
import { buttonVariants } from "../ui/button.tsx";

// A browser that blocks storage throws on each access to `localStorage`
function isFavorite(slug: string): boolean {
  try {
    return readFavorites(localStorage).includes(favoriteId(slug));
  } catch {
    return false;
  }
}

export default function SaveButton({ slug }: { slug: string }) {
  const [saved, setSaved] = useState(() => isFavorite(slug));
  const Icon = saved ? HeartMinus : HeartPlus;
  const toggle = () => {
    try {
      setSaved(toggleFavorite(localStorage, slug));
    } catch {
      // The browser did not save the park, so the button does not change
    }
  };
  return (
    <button
      type="button"
      aria-pressed={saved}
      className={`${buttonVariants({ variant: "outline", size: "sm" })} ml-2`}
      onClick={toggle}
    >
      <Icon className={saved ? "shrink-0 size-5 text-primary" : "shrink-0 size-5"} />
      Save
    </button>
  );
}

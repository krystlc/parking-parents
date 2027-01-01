import type { SatteriProcessorOptions } from "@astrojs/markdown-satteri";
import Slugger from "github-slugger";

type HastPlugin = NonNullable<SatteriProcessorOptions["hastPlugins"]>[number];

/** The id rule of the old site, so that links to a heading continue to work. */
export function headingId(slug: string): string {
  return slug
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .replace(/^(\d)/, "_$1");
}

/** A factory, so that each file starts with a new slugger. */
export const headingIds = (() => {
  const slugger = new Slugger();
  return {
    name: "old-heading-ids",
    element: {
      filter: ["h1", "h2", "h3", "h4", "h5", "h6"],
      visit(node, ctx) {
        if (typeof node.properties?.id === "string") return;
        ctx.setProperty(node, "id", headingId(slugger.slug(ctx.textContent(node))));
      },
    },
  };
}) satisfies HastPlugin;

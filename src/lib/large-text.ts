import type { SatteriProcessorOptions } from "@astrojs/markdown-satteri";

type HastPlugin = NonNullable<SatteriProcessorOptions["hastPlugins"]>[number];

/**
 * Prepares an article for large text. A table gets a box that scrolls. The box can have the keyboard focus, and the
 * heading above it gives the name. Use it after `headingIds`.
 */
export const largeText = (() => {
  let heading: string | undefined;
  return {
    name: "large-text",
    element: {
      filter: ["h1", "h2", "h3", "h4", "h5", "h6", "table"],
      visit(node, ctx) {
        if (node.tagName !== "table") {
          heading = String(node.properties.id);
          return;
        }
        ctx.wrapNode(node, {
          type: "element",
          tagName: "div",
          properties: { role: "region", tabIndex: 0, ariaLabelledBy: heading ? [heading] : undefined, className: ["overflow-x-auto"] },
          children: [],
        });
      },
    },
  };
}) satisfies HastPlugin;

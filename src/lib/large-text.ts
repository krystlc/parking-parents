import type { SatteriProcessorOptions } from "@astrojs/markdown-satteri";

type HastPlugin = NonNullable<SatteriProcessorOptions["hastPlugins"]>[number];

/** The position after the slash in `word/word` with more than 16 characters. A browser does not start a new line there. */
const LONG_PAIR = /(?<=(?<!\S)(?=\S{17})[^\s/]+\/)(?=[^\s/]+(?!\S))/;

/**
 * Prepares an article for large text. A table gets a box that scrolls. The box can have the keyboard focus, and the
 * heading above it gives the name. Two long words with a slash can be on two lines. Use it after `headingIds`.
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
    text(node, ctx) {
      const parts = node.value.split(LONG_PAIR);
      if (parts.length === 1) return;
      ctx.replaceNode(
        node,
        parts.flatMap((value, index) => [
          ...(index > 0 ? [{ type: "element" as const, tagName: "wbr", properties: {}, children: [] }] : []),
          { type: "text" as const, value },
        ]),
      );
    },
  };
}) satisfies HastPlugin;

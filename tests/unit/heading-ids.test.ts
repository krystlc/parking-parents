import { satteri } from "@astrojs/markdown-satteri";
import { expect, it } from "vitest";
import { headingIds } from "../../src/lib/heading-ids.ts";

const processor = satteri({ features: { smartPunctuation: false }, hastPlugins: [headingIds] });
const renderer = await processor.createRenderer({} as never);
const render = async (markdown: string) => (await renderer.render(markdown)).code;
const ids = async (markdown: string) => [...(await render(markdown)).matchAll(/ id="([^"]*)"/g)].map((match) => match[1]);

it.each([
  ['### The "Clean & Dry" Kit', "the-clean-dry-kit"],
  ["## 🚽 Restrooms", "restrooms"],
  ["### **Amenities & Facilities**", "amenities-facilities"],
  ["## 3 Tips", "_3-tips"],
])("gives the old id for %s", async (markdown, id) => {
  expect(await ids(markdown)).toEqual([id]);
});

it("makes a repeated id different, and starts again for each file", async () => {
  expect(await ids("## Tips\n\n## Tips")).toEqual(["tips", "tips-1"]);
  expect(await ids("## Tips")).toEqual(["tips"]);
});

it("keeps straight quotation marks", async () => {
  expect(await render('A "good" park -- yes')).toContain("&quot;good&quot; park -- yes".replaceAll("&quot;", '"'));
});

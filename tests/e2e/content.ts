import { readdirSync, readFileSync } from "node:fs";

const PARKS = "content/parks";

/** The facts of each park, from the content files. Only for the simple values that the tests need. */
export const parks = readdirSync(PARKS).map((slug) => {
  const text = readFileSync(`${PARKS}/${slug}/index.md`, "utf8").split(/^---$/m)[1]!;
  const value = (name: string) => text.match(new RegExp(`^\\s*${name}: *"?(.*?)"? *$`, "m"))?.[1];
  const [latitude, longitude] = value("coordinates")!.slice(1, -1).split(",").map(Number);
  return {
    slug,
    title: value("title")!,
    fenced: value("fenced") === "true",
    shade: value("shade") === "true",
    restrooms: value("restrooms") === "true",
    freeParking: value("parking") === "free",
    latitude: latitude!,
    longitude: longitude!,
  };
});

import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import { reportLoader } from "./lib/report-loader.ts";
import { parkSchema, reportSchema } from "./lib/schemas.ts";

const base = "./content/parks";

export const collections = {
  // The id is the park folder: `branchton-park`
  parks: defineCollection({
    loader: glob({ base, pattern: "*/index.md", generateId: ({ entry }) => entry.replace(/\/index\.md$/, "") }),
    schema: parkSchema,
  }),
  // The id is the folder and the file: `julian-b-lane-park/2026-02-22`
  reports: defineCollection({
    loader: reportLoader({ base, pattern: ["*/*.md", "!*/index.md"], generateId: ({ entry }) => entry.replace(/\.md$/, "") }),
    schema: reportSchema,
  }),
};

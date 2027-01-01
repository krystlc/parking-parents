import { readFile } from "node:fs/promises";
import { glob, type Loader } from "astro/loaders";
import { extractFrontmatter } from "astro/markdown";

/** The text of an unquoted date in the front matter, for example `2026-02-30`. */
function dateText(file: string): string | undefined {
  return extractFrontmatter(file)?.match(/^date:\s*(\d{4}-\d{1,2}-\d{1,2})/m)?.[1];
}

/**
 * The `glob` loader for field reports, with the date as the text in the file.
 * YAML changes an unquoted date to a `Date`, and changes 30 February to 2 March. The schema then cannot see the error.
 */
export function reportLoader(options: Parameters<typeof glob>[0]): Loader {
  const loader = glob(options);
  return {
    ...loader,
    load: (context) =>
      loader.load({
        ...context,
        parseData: async (entry) => {
          if (!(entry.data.date instanceof Date) || !entry.filePath) return context.parseData(entry);
          const date = dateText(await readFile(entry.filePath, "utf8"));
          // Without a text, the schema gets the `Date` and rejects it
          return context.parseData({ ...entry, data: { ...entry.data, date: date ?? entry.data.date } });
        },
      }),
  };
}

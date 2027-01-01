import { execFile } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "../..");

/** Reads one report file with `astro sync` and the content rules of this project, in a small copy of the project. */
async function syncReport(date: string, start = "") {
  await mkdir(join(ROOT, "test-results"), { recursive: true });
  const project = await mkdtemp(join(ROOT, "test-results/report-"));
  try {
    await cp(join(ROOT, "src/content.config.ts"), join(project, "src/content.config.ts"));
    await cp(join(ROOT, "src/lib"), join(project, "src/lib"), { recursive: true });
    await writeFile(join(project, "package.json"), '{ "type": "module" }');
    await mkdir(join(project, "content/parks/test-park"), { recursive: true });
    await writeFile(
      join(project, "content/parks/test-park/report.md"),
      `${start}---\ntitle: Test report\ndate: ${date}\nvibe: [Quiet]\ndescription: Short.\n---\n\ndate: 2026-01-01\n`,
    );
    const { code, output } = await new Promise<{ code: unknown; output: string }>((resolve) => {
      execFile(
        process.execPath,
        [join(ROOT, "node_modules/astro/bin/astro.mjs"), "sync"],
        { cwd: project, env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" } },
        (error, stdout, stderr) =>
          resolve({ code: error ? error.code : 0, output: stripVTControlCharacters(stdout + stderr) }),
      );
    });
    const store = code === 0 ? await readFile(join(project, "node_modules/.astro/data-store.json"), "utf8") : "";
    return { code, output, store };
  } finally {
    await rm(project, { recursive: true, force: true });
  }
}

it.concurrent.each(["2026-02-30", '"2026-02-30"', "2026-02-30 # comment", "2026-02-30T10:00:00Z"])(
  "stops on the date %s and names the file and the field",
  { timeout: 30_000 },
  async (date) => {
    const { code, output } = await syncReport(date);
    expect(code).toBe(1);
    expect(output).toContain("content/parks/test-park/report.md");
    expect(output).toMatch(/\bdate: Must be a real date/);
  },
);

it.concurrent.each(["2026-02-15", '"2026-02-15"', "'2026-02-15'", '"20260215"'])(
  "accepts the date %s",
  { timeout: 30_000 },
  async (date) => {
    const { code, output, store } = await syncReport(date);
    expect(code, output).toBe(0);
    expect(store).toContain("2026-02-15");
  },
);

// The body of the report has the line `date: 2026-01-01`
it.concurrent("reads the date from the front matter when the file starts with a byte order mark", { timeout: 30_000 }, async () => {
  const { code, output, store } = await syncReport("2026-02-15", "\uFEFF");
  expect(code, output).toBe(0);
  expect(store).toContain("2026-02-15");
  expect(store).not.toMatch(/"2026-01-01"/);
});

it.concurrent("stops on an incorrect date when the file starts with a byte order mark", { timeout: 30_000 }, async () => {
  const { code, output } = await syncReport("2026-02-30", "\uFEFF");
  expect(code).toBe(1);
  expect(output).toMatch(/\bdate: Must be a real date/);
});

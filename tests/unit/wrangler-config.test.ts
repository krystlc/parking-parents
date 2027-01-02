import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const read = (file: string) => {
  const { config, error } = ts.parseConfigFileTextToJson(file, readFileSync(file, "utf8"));
  expect(error).toBeUndefined();
  return config;
};

describe("Wrangler configurations", () => {
  const site = read("wrangler.jsonc");
  const preview = read("wrangler.preview.jsonc");

  it("stops a deploy of the site without the two secrets", () => {
    expect(site.secrets.required).toEqual(["RESEND_API_KEY", "RESEND_AUDIENCE_ID"]);
  });

  it("has no account, because the repository is public", () => {
    expect(site).not.toHaveProperty("account_id");
    expect(preview).not.toHaveProperty("account_id");
  });

  it("hides only the workers.dev addresses from search engines", () => {
    expect(readFileSync("public/_headers", "utf8")).toBe(
      "https://:version.:subdomain.workers.dev/*\n  X-Robots-Tag: noindex\n",
    );
  });

  it("keeps the preview apart from the site", () => {
    expect(site.name).toBe("parking-parents");
    expect(preview.name).toBe("parking-parents-preview");
    expect(site.assets.directory).toBe("./dist");
    expect(preview.assets.directory).toBe("./dist-preview");
  });

  it("gives the preview only static files at one workers.dev address", () => {
    expect(preview.workers_dev).toBe(true);
    expect(preview.preview_urls).toBe(false);
    for (const key of ["main", "secrets", "vars", "env", "route", "routes"]) {
      expect(preview).not.toHaveProperty(key);
    }
  });
});

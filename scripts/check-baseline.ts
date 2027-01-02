// Compares the build in `dist` with the recorded site in `tests/baseline`.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";

const ROOT = join(import.meta.dirname, "..");
const DIST = join(ROOT, "dist");
const SITE = "https://parkingparents.com";
const IMAGE_SIZE = "1200 x 600";

type JsonLd = Record<string, any>;
interface Page {
  title: string | null;
  description: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  twitterCard: string | null;
  hasOgImage: boolean;
  articleTags: string[];
  headingIds: string[];
  jsonLd: JsonLd[];
}
type Field = keyof Page;

interface ApprovedDifference {
  page: RegExp;
  field: Field;
  reason: string;
  /** Changes the old value to the approved value. All other values are an error. */
  change: (old: any) => unknown;
}

const newDescription = (page: RegExp, description: string): ApprovedDifference[] => {
  const reason = "the old description was too short";
  return [
    { page, field: "description", reason, change: () => description },
    { page, field: "ogDescription", reason, change: () => description },
    {
      page,
      field: "jsonLd",
      reason,
      change: (items: JsonLd[]) => items.map((item) => (item["@type"] === "Park" ? { ...item, description } : item)),
    },
  ];
};

const changeItems = (type: string, change: (item: JsonLd) => JsonLd) => (items: JsonLd[]) =>
  items.map((item) => (item["@type"] === type ? change(item) : item));

/** The differences that the design of BAD-48 approves. */
const APPROVED: ApprovedDifference[] = [
  { page: /^\/blog\/$/, field: "title", reason: "the page had no title", change: () => "Field Reports | Parking Parents" },
  { page: /^\/parks\/$/, field: "title", reason: "the page had no title", change: () => "Find a Park | Parking Parents" },
  ...newDescription(
    /^\/parks\/branchton-park\/$/,
    "Fenced, shaded park in Thonotosassa with restrooms and paved paths. Full field notes are coming soon.",
  ),
  ...newDescription(
    /^\/parks\/cross-creek-park\/$/,
    "Fenced, shaded park in Tampa with paved paths and no restrooms. Full field notes are coming soon.",
  ),
  {
    page: /^\/parks\/./,
    field: "jsonLd",
    reason: "breadcrumb URLs end with a slash",
    change: changeItems("BreadcrumbList", (item) => ({
      ...item,
      itemListElement: item.itemListElement.map((crumb: JsonLd) => ({ ...crumb, item: `${crumb.item}/` })),
    })),
  },
  {
    page: /^\/parks\/./,
    field: "jsonLd",
    reason: "the postal code is text, and an empty image is absent",
    change: changeItems("Park", ({ image, ...item }) => ({
      ...item,
      ...(image === null ? {} : { image }),
      address: { ...item.address, postalCode: String(item.address.postalCode) },
    })),
  },
  {
    page: /^\/parks\/./,
    field: "jsonLd",
    reason: "the published date has no time",
    change: changeItems("Review", (item) => ({ ...item, datePublished: item.datePublished.slice(0, 10) })),
  },
];

const PRIORITIES: [RegExp, string][] = [
  [/^\/kit\/$/, "monthly 0.8"],
  [/^\/parks\/[^/]+\/$/, "weekly 1.0"],
  [/^\/parks\/[^/]+\/[^/]+\/$/, "monthly 0.5"],
  [/./, "weekly 0.8"],
];

const errors: string[] = [];
const approved: string[] = [];
const show = (value: unknown) => JSON.stringify(value);

const decode = (text: string) =>
  text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");

const attribute = (tag: string, name: string) => {
  const value = tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
  return value === undefined ? null : decode(value);
};

const metaValues = (html: string, name: string) =>
  [...html.matchAll(/<meta\s[^>]*>/g)]
    .map(([tag]) => tag)
    .filter((tag) => (attribute(tag, "name") ?? attribute(tag, "property")) === name)
    .map((tag) => attribute(tag, "content") ?? "");

function readPage(html: string): Page {
  const meta = (name: string) => metaValues(html, name)[0] ?? null;
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  return {
    title: title ? decode(title) : null,
    description: meta("description"),
    ogTitle: meta("og:title"),
    ogDescription: meta("og:description"),
    twitterCard: meta("twitter:card"),
    hasOgImage: meta("og:image") !== null,
    articleTags: metaValues(html, "article:tag"),
    headingIds: [...html.matchAll(/<h[1-6](\s[^>]*)>/g)].flatMap(([tag]) => attribute(tag, "id") ?? []),
    jsonLd: [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map((match) =>
      JSON.parse(match[1]!),
    ),
  };
}

function comparePage(path: string, html: string, baseline: Page) {
  const page = readPage(html);
  for (const field of Object.keys(baseline) as Field[]) {
    const differences = APPROVED.filter((entry) => entry.field === field && entry.page.test(path));
    let expected: unknown = baseline[field];
    for (const { change, reason } of differences) {
      const next = change(expected);
      if (!isDeepStrictEqual(next, expected)) approved.push(`${path} ${field}: ${reason}`);
      expected = next;
    }
    if (!isDeepStrictEqual(page[field], expected)) {
      errors.push(`${path} ${field}\n    old: ${show(expected)}\n    new: ${show(page[field])}`);
    }
  }

  if (!/<html[^>]*\slang="en"/.test(html)) errors.push(`${path} the html element has no lang="en"`);
  const canonical = html.match(/<link[^>]*rel="canonical"[^>]*>/)?.[0];
  if (!canonical || attribute(canonical, "href") !== SITE + path) errors.push(`${path} incorrect canonical link`);
}

function checkImages(path: string, html: string) {
  for (const url of [...metaValues(html, "og:image"), ...metaValues(html, "twitter:image")]) {
    const file = join(DIST, url.replace(SITE, ""));
    if (!url.startsWith(`${SITE}/`) || !existsSync(file)) {
      errors.push(`${path} no share image file for ${url}`);
      continue;
    }
    const png = readFileSync(file);
    const isPng = png.subarray(1, 4).toString("latin1") === "PNG";
    const size = isPng ? `${png.readUInt32BE(16)} x ${png.readUInt32BE(20)}` : "not a PNG file";
    if (size !== IMAGE_SIZE) errors.push(`${path} share image ${url} is ${size}, not ${IMAGE_SIZE}`);
  }
}

function checkLinks(path: string, html: string) {
  for (const [tag] of html.matchAll(/<(?:a|link)\s[^>]*>/g)) {
    const href = attribute(tag, "href");
    if (!href?.startsWith("/")) continue;
    const target = href.replace(/[?#].*/, "");
    const isFile = /\.\w+$/.test(target);
    if (!isFile && !target.endsWith("/")) errors.push(`${path} the link ${href} does not end with a slash`);
    if (!existsSync(join(DIST, target, isFile ? "" : "index.html"))) {
      errors.push(`${path} the link ${href} has no file`);
    }
  }
}

function checkSitemap(pages: string[]) {
  const file = join(DIST, "sitemap.xml");
  if (!existsSync(file)) return; // The route check reports it
  const actual = [...readFileSync(file, "utf8").matchAll(/<url>(.*?)<\/url>/gs)].map(([, url]) => {
    const value = (name: string) => url!.match(new RegExp(`<${name}>(.*?)</${name}>`))?.[1];
    return `${value("loc")} ${value("changefreq")} ${value("priority")}`;
  });
  const expected = pages.map((path) => `${SITE}${path} ${PRIORITIES.find(([pattern]) => pattern.test(path))![1]}`);
  for (const line of expected) if (!actual.includes(line)) errors.push(`/sitemap.xml does not have: ${line}`);
  for (const line of actual) if (!expected.includes(line)) errors.push(`/sitemap.xml has more than the baseline: ${line}`);
  if (actual.length !== new Set(actual).size) errors.push("/sitemap.xml has a repeated URL");
}

const routes = readFileSync(join(ROOT, "tests/baseline/routes.txt"), "utf8").split("\n").filter(Boolean);
const baseline: Record<string, Page> = JSON.parse(readFileSync(join(ROOT, "tests/baseline/pages.json"), "utf8"));

for (const route of routes) {
  const file = join(DIST, route.endsWith("/") ? `${route}index.html` : route);
  if (!existsSync(file)) errors.push(`${route} is not in the build`);
  else if (route.endsWith("/")) comparePage(route, readFileSync(file, "utf8"), baseline[route]!);
}

const htmlFiles = existsSync(DIST)
  ? readdirSync(DIST, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".html"))
  : [];
for (const file of htmlFiles) {
  const path = `/${file.replace(/index\.html$/, "")}`;
  const html = readFileSync(join(DIST, file), "utf8");
  checkImages(path, html);
  checkLinks(path, html);
  const forms = html.split('id="email"').length - 1;
  const expected = path === "/parks/" ? 0 : 1;
  if (forms !== expected) errors.push(`${path} has ${forms} newsletter forms, not ${expected}`);
}
checkSitemap(routes.filter((route) => route.endsWith("/")));

console.log(`Approved differences: ${approved.length}`);
for (const line of approved) console.log(`  ${line}`);
if (errors.length > 0) {
  console.error(`Errors: ${errors.length}`);
  for (const line of errors) console.error(`  ${line}`);
  process.exit(1);
}
console.log(`The build matches the baseline: ${routes.length} routes, ${htmlFiles.length} HTML files.`);

// Deploys or deletes the preview Worker, and never the real site. The steps are in docs/cutover.md.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";
import ts from "typescript";

const NAME = "parking-parents-preview";
const CONFIG_FILE = "wrangler.preview.jsonc";
const CONFIG = ["--config", CONFIG_FILE];
const DIST = "dist-preview";
const HEADERS = "https://:version.:subdomain.workers.dev/*\n  X-Robots-Tag: noindex\n";

const stop = (message: string): never => {
  console.error(message);
  process.exit(1);
};

function run(...command: string[]) {
  const { status } = spawnSync("pnpm", command, {
    stdio: "inherit",
    // In wrangler, this variable goes before --name
    env: { ...process.env, WRANGLER_CI_OVERRIDE_NAME: NAME },
  });
  if (status !== 0) process.exit(status ?? 1);
}

function checkConfig() {
  const { config, error } = ts.parseConfigFileTextToJson(CONFIG_FILE, readFileSync(CONFIG_FILE, "utf8"));
  if (error) stop(`No deploy. ${CONFIG_FILE} is not correct JSON.`);
  // The function sees each key at each level
  JSON.stringify(config, (key, value) => {
    if (/^(routes?|(custom_)?domains?)$/.test(key)) stop(`No deploy. ${CONFIG_FILE} has "${key}".`);
    return value;
  });
  if (config.assets?.directory !== `./${DIST}`) stop(`No deploy. assets.directory in ${CONFIG_FILE} is not ./${DIST}.`);
}

/** The local files that a page names, also with the address of the real site, as in a share image. */
const LOCAL_FILE = /["'\s,](?:https:\/\/parkingparents\.com)?(\/(?!\/)[^"'\s,?#<>]+\.\w+)(?=["'\s,?#])/g;

function examine() {
  const errors: string[] = [];
  const needed = new Set(["/404.html", "/_redirects"]);
  for (const route of readFileSync("tests/baseline/routes.txt", "utf8").split("\n").filter(Boolean)) {
    needed.add(route.endsWith("/") ? `${route}index.html` : route);
  }
  const headers = join(DIST, "_headers");
  if (!existsSync(headers) || readFileSync(headers, "utf8") !== HEADERS) errors.push("_headers is not the host rule");
  for (const file of readdirSync(DIST, { recursive: true, encoding: "utf8" })) {
    if (!file.endsWith(".html")) continue;
    const html = readFileSync(join(DIST, file), "utf8");
    if (/id="email"|NewsletterForm|Subscribe/.test(html)) errors.push(`${file} has the newsletter form`);
    for (const [, path] of html.matchAll(LOCAL_FILE)) needed.add(decodeURI(path!));
  }
  for (const path of needed) {
    const file = join(DIST, path);
    if (!existsSync(file) || statSync(file).size === 0) errors.push(`${path} is missing or empty`);
  }
  if (errors.length > 0) stop(`No deploy. ${DIST} is not correct:\n  ${errors.join("\n  ")}`);
}

const [action, ...rest] = process.argv.slice(2);
// pnpm also sends a "--". After it, wrangler does not read --dry-run as an option.
const args = rest.filter((arg) => arg !== "--");

if (args.some((arg) => arg !== "--dry-run")) stop("The only permitted argument is --dry-run.");

if (action === "deploy") {
  checkConfig();
  rmSync(DIST, { recursive: true, force: true });
  run("build:preview");
  examine();
  run("exec", "wrangler", "deploy", ...CONFIG, "--name", NAME, ...args);
} else if (action === "delete") {
  console.log(`This command deletes the Worker ${NAME}.`);
  if (!process.stdin.isTTY) stop("Nothing was deleted: a person must confirm this in a terminal.");
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await terminal.question("Write the name of the Worker to continue: ");
  terminal.close();
  if (answer.trim() !== NAME) stop("Nothing was deleted: the name is different.");
  run("exec", "wrangler", "delete", NAME, ...CONFIG, ...args);
} else {
  stop("Use `pnpm deploy:preview` or `pnpm delete:preview`.");
}

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles/global.css", "utf8");
type Roles = Record<string, string>;

/** The color roles in the first `:root` block after the position. */
function rolesAfter(position: number): Roles {
  const start = css.indexOf(":root {", position);
  const block = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries([...block.matchAll(/--([a-z-]+): (#[0-9a-f]{6});/g)].map(([, name, color]) => [name, color]));
}
const light = rolesAfter(0);
const dark = rolesAfter(css.indexOf("prefers-color-scheme: dark"));

// The formulas of WCAG 2
function luminance(color: string) {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const value = parseInt(color.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
}
function contrast(first: string, second: string) {
  const [low, high] = [luminance(first), luminance(second)].sort((a, b) => a - b);
  return (high! + 0.05) / (low! + 0.05);
}

it("calculates the contrast", () => {
  expect(contrast("#000000", "#ffffff")).toBeCloseTo(21);
  expect(contrast("#e27396", "#ffffff")).toBeCloseTo(2.95, 2);
});

it("has the same roles in light and dark mode", () => {
  expect(Object.keys(light)).toHaveLength(32);
  expect(Object.keys(dark)).toEqual(Object.keys(light));
});

describe.each([
  ["light", light],
  ["dark", dark],
])("%s mode", (_mode, roles) => {
  const surfaces = Object.keys(roles).filter((name) => /^surface(?!-variant)/.test(name));

  it.each(Object.keys(light).filter((name) => /^on-(?!surface)/.test(name)))("%s is readable on its role", (name) => {
    expect(contrast(roles[name]!, roles[name.slice("on-".length)]!)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["on-surface", "on-surface-variant", "primary"])("%s is readable on each surface color", (name) => {
    expect(surfaces).toHaveLength(8);
    for (const surface of surfaces) {
      expect(contrast(roles[name]!, roles[surface]!), surface).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("has readable text on the variant and the inverse surface", () => {
    expect(contrast(roles["on-surface-variant"]!, roles["surface-variant"]!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(roles["inverse-on-surface"]!, roles["inverse-surface"]!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(roles["inverse-primary"]!, roles["inverse-surface"]!)).toBeGreaterThanOrEqual(4.5);
  });

  it("has a focus ring that is visible on each map color", () => {
    // The worst map color is between the two ring colors. Its contrast with each of them is the square root of this value.
    const beige = css.match(/--color-beige: (#[0-9a-f]{6});/)![1]!;
    expect(contrast(roles["on-primary-container"]!, beige)).toBeGreaterThanOrEqual(3 ** 2);
  });

  it.each(["surface", "surface-container-lowest"])("has a visible field border on %s", (surface) => {
    expect(contrast(roles.outline!, roles[surface]!)).toBeGreaterThanOrEqual(3);
  });
});

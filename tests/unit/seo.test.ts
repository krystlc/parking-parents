import { expect, it } from "vitest";
import { breadcrumbJsonLd, breadcrumbs, serializeJsonLd } from "../../src/lib/seo.ts";

it("does not let the text close the script element", () => {
  const data = { description: 'A </script><script>alert("x")</script> park' };
  const output = serializeJsonLd(data);
  expect(output).not.toContain("</script>");
  expect(JSON.parse(output)).toEqual(data);
});

it("makes breadcrumbs from the URL", () => {
  const path = "/parks/julian-b-lane-park/2026-02-22/";
  expect(breadcrumbs(path)).toEqual([
    { label: "Parks", href: "/parks/" },
    { label: "Julian B Lane Park", href: "/parks/julian-b-lane-park/" },
    { label: "2026 02 22", href: path },
  ]);
  expect(breadcrumbJsonLd(path).itemListElement).toMatchObject([
    { position: 1 },
    { position: 2 },
    { position: 3, name: "2026 02 22", item: `https://parkingparents.com${path}` },
  ]);
});

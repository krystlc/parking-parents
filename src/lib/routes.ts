import { frontmatter as kit } from "../pages/kit.mdx";
import { getParks, getReports, pathOf } from "./content.ts";

export const HOME = {
  title: "Parking Parents",
  description:
    "Search by fencing, shade, terrain, and more. Because a park with a hot slide and no toilets isn't a park—it's a mistake.",
};

interface Route {
  path: string;
  changefreq: "weekly" | "monthly";
  priority: string;
  /** The text of the share image. Pages without a text have no image. */
  image?: { title: string; description: string };
}

/** All public pages, for the sitemap and the share images. */
export async function getRoutes(): Promise<Route[]> {
  const parks = await getParks();
  const reports = await getReports();
  return [
    { path: "/", changefreq: "weekly", priority: "0.8", image: HOME },
    { path: "/blog/", changefreq: "weekly", priority: "0.8" },
    { path: "/kit/", changefreq: "monthly", priority: "0.8", image: { title: kit.title, description: kit.description } },
    { path: "/parks/", changefreq: "weekly", priority: "0.8" },
    ...parks.map((park) => ({
      path: pathOf(park),
      changefreq: "weekly" as const,
      priority: "1.0",
      image: park.data,
    })),
    ...reports.map((report) => ({
      path: pathOf(report),
      changefreq: "monthly" as const,
      priority: "0.5",
      image: report.data,
    })),
  ];
}

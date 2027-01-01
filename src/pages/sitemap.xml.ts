import type { APIRoute } from "astro";
import { getRoutes } from "../lib/routes.ts";
import { absoluteUrl } from "../lib/seo.ts";

export const GET: APIRoute = async () => {
  const urls = (await getRoutes()).map(
    ({ path, changefreq, priority }) =>
      `  <url><loc>${absoluteUrl(path)}</loc><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`,
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
};

import type { APIRoute, GetStaticPaths } from "astro";
import { getRoutes } from "../../lib/routes.ts";
import { shareImagePath } from "../../lib/seo.ts";
import { renderShareImage } from "../../lib/share-image.tsx";

export const getStaticPaths = (async () =>
  (await getRoutes()).flatMap(({ path, image }) =>
    image ? [{ params: { slug: shareImagePath(path).slice("/og/".length, -".png".length) }, props: image }] : [],
  )) satisfies GetStaticPaths;

export const GET: APIRoute<{ title: string; description: string }> = async ({ props }) =>
  new Response(new Uint8Array(await renderShareImage(props)), { headers: { "Content-Type": "image/png" } });

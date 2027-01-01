import type { CollectionEntry } from "astro:content";

export const SITE_URL = "https://parkingparents.com";
const CONTEXT = "https://schema.org";

export type JsonLd = Record<string, unknown>;

export const absoluteUrl = (path: string) => new URL(path, SITE_URL).href;

/** `/kit/` gives `/og/kit.png`. */
export const shareImagePath = (path: string) => `/og/${path.replace(/^\/|\/$/g, "") || "home"}.png`;

const parkDataId = (slug: string) => `${SITE_URL}/parks/${slug}#park`;

/** JSON for a script element. The text cannot close the element. */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

/** `/parks/julian-b-lane-park/` gives `Parks` and `Julian B Lane Park`. */
export function breadcrumbs(path: string) {
  const parts = path.split("/").filter(Boolean);
  return parts.map((part, index) => ({
    label: part
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" "),
    href: `/${parts.slice(0, index + 1).join("/")}/`,
  }));
}

export function breadcrumbJsonLd(path: string): JsonLd {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs(path).map(({ label, href }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: label,
      item: absoluteUrl(href),
    })),
  };
}

export function parkJsonLd({ id, data }: Pick<CollectionEntry<"parks">, "id" | "data">): JsonLd {
  const amenities: [string, boolean][] = [
    ["Fenced", data.fenced],
    ["Restrooms", data.restrooms],
    ["Shaded", data.shade],
    ["Stroller Friendly", data.strollerFriendly],
  ];
  return {
    "@context": CONTEXT,
    "@type": "Park",
    "@id": parkDataId(id),
    name: data.title,
    description: data.description,
    image: data.featuredImage,
    address: {
      "@type": "PostalAddress",
      streetAddress: data.address.street,
      addressLocality: data.address.city,
      addressRegion: data.address.state,
      postalCode: data.address.zip,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: data.coordinates[0],
      longitude: data.coordinates[1],
    },
    amenityFeature: amenities
      .filter(([, available]) => available)
      .map(([name]) => ({ "@type": "LocationFeatureSpecification", name, value: "true" })),
  };
}

export function reviewJsonLd(
  parkSlug: string,
  { data }: Pick<CollectionEntry<"reports">, "data">,
): JsonLd {
  return {
    "@context": CONTEXT,
    "@type": "Review",
    headline: data.title,
    description: data.description,
    datePublished: data.date,
    author: { "@type": "Organization", name: "Parking Parents" },
    itemReviewed: {
      "@type": "Park",
      "@id": parkDataId(parkSlug),
      name: parkSlug.replaceAll("-", " "),
    },
    reviewRating: { "@type": "Rating", ratingValue: "5", bestRating: "5" },
  };
}

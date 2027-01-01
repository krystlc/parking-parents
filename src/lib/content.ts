import { getCollection } from "astro:content";

export const getParks = async () =>
  (await getCollection("parks")).sort((a, b) => a.id.localeCompare(b.id));

/** All field reports, or the reports of one park. Newest first. */
export const getReports = async (parkSlug?: string) =>
  (await getCollection("reports", ({ id }) => !parkSlug || parkSlugOf(id) === parkSlug)).sort((a, b) =>
    b.data.date.localeCompare(a.data.date),
  );

/** `julian-b-lane-park/2026-02-22` gives `julian-b-lane-park`. */
export const parkSlugOf = (reportId: string) => reportId.split("/")[0]!;

/** The URL of a park or a field report. */
export const pathOf = ({ id }: { id: string }) => `/parks/${id}/`;

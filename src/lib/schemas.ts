import { z } from "astro/zod";
import { TERRAIN_TYPES } from "./terrain.ts";

export const PARKING_TYPES = ["free", "paid", "none"] as const;
export const AGE_GROUPS = ["infant", "toddler", "young_child", "big_kid"] as const;

export const parkSchema = z.object({
  title: z.string().min(5).max(60),
  description: z.string().min(50).max(160), // Search engines show about this length

  address: z.object({
    street: z.string(),
    city: z.string().default("Tampa"),
    state: z.string().length(2).default("FL"),
    // YAML reads a zip code without quotation marks as a number
    zip: z.union([z.string(), z.number().transform(String)]).optional(),
  }),

  coordinates: z.tuple([z.number(), z.number()]), // Latitude, longitude

  fenced: z.boolean().default(false),
  restrooms: z.boolean().default(false),
  shade: z.boolean().default(false),
  babySwings: z.boolean().default(false),
  strollerFriendly: z.boolean().default(true),

  terrain: z.array(z.enum(TERRAIN_TYPES)),
  // Optional: leave these out when nobody knows the value
  parking: z.enum(PARKING_TYPES).optional(),
  ageGroup: z.array(z.enum(AGE_GROUPS)).optional(),

  featuredImage: z.url().optional(),
});

const DATE_RULE = "Must be a real date in the form YYYY-MM-DD or YYYYMMDD";

/** Accepts `YYYYMMDD` and `YYYY-MM-DD`. Gives `YYYY-MM-DD`. The loader gives an unquoted YAML date as text. */
const reportDate = z
  .string({ message: DATE_RULE })
  .transform((value) => value.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3"))
  .pipe(z.iso.date({ message: DATE_RULE }));

export const reportSchema = z.object({
  title: z.string().min(5).max(70),
  description: z.string().max(160),
  date: reportDate,
  vibe: z.array(z.string()).min(1),
  author: z.string().default("Pops"),
});

import type { MapPark } from "../../src/lib/filters.ts";

const park = (
  slug: string,
  title: string,
  street: string,
  coordinates: MapPark["coordinates"],
  city: string,
  restrooms = true,
  fencedAndShaded = true,
): MapPark => ({
  slug,
  title,
  street,
  coordinates,
  city,
  restrooms,
  description: "",
  fenced: fencedAndShaded,
  shade: fencedAndShaded,
  terrain: ["paved"],
});

/** The 5 parks of the recorded baseline. */
export const parks: MapPark[] = [
  park("branchton-park", "Branchton Park", "15508 Morris Bridge Rd", [28.1422896, -82.2853778], "Thonotosassa"),
  park("cross-creek-park", "Cross Creek Park", "10310 Lion's Den Drive", [28.156576, -82.319119], "Tampa", false),
  park("flatwoods-park", "Flatwoods Park", "18205 Bruce B Downs Blvd", [28.1140756, -82.3064378], "Tampa", true, false),
  park("highland-recreation-complex", "Highland Recreation Complex", "400 Highland Ave", [27.9207572, -82.7736816], "Largo"),
  park("julian-b-lane-park", "Julian B Lane Riverfront Park", "1001 N Blvd", [27.9532759, -82.4683184], "Tampa"),
];

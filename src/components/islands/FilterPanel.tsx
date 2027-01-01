import { Accessibility, ListFilterPlus, Search, ShieldCheck } from "lucide-react";
import { DEFAULT_FILTERS, type ParkFilters } from "../../lib/filters.ts";
import type { TerrainType } from "../../lib/terrain.ts";
import { Button, buttonVariants } from "../ui/button.tsx";
import { Input } from "../ui/input.tsx";
import { Sheet, SheetClose, SheetCloseIcon, SheetContent, SheetTitle, SheetTrigger } from "../ui/sheet.tsx";

const SURFACES: { label: string; value: TerrainType }[] = [
  { label: "Paved Paths (Stroller friendly)", value: "paved" },
  { label: "Rubber Flooring", value: "rubber" },
  { label: "Wood Chips", value: "woodchips" },
];

const FLAGS = [
  { label: "Fully Fenced-In", name: "f" },
  { label: "Shaded Play Area", name: "s" },
] as const;

const option = "flex items-center gap-2";
const control = "size-4 accent-primary";
const heading = "text-headline-sm flex items-center gap-2";

interface Props {
  filters: ParkFilters;
  onChange: (filters: ParkFilters) => void;
}

/** The Filter button and its panel. */
export default function FilterPanel({ filters, onChange }: Props) {
  return (
    <Sheet>
      <SheetTrigger className={`${buttonVariants({ variant: "outline" })} absolute top-2 right-2 z-1001`}>
        <ListFilterPlus className="shrink-0 size-6 text-secondary" />
        Filter
      </SheetTrigger>
      <SheetContent side="left">
        <div className="p-4 sm:px-6 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <SheetTitle>Find Your Perfect Park</SheetTitle>
            <SheetCloseIcon />
          </div>
          <div className="relative">
            <Search className="absolute inset-y-0 start-2.5 my-auto size-5 text-on-surface-variant" />
            <Input
              type="text"
              aria-label="Search"
              placeholder="Search by park name or neighborhood..."
              space="start"
              value={filters.q}
              onChange={(event) => onChange({ ...filters, q: event.target.value })}
            />
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-4">
          <div className="space-y-2">
            <h3 className={heading}>
              <ShieldCheck className="size-[1em]" /> Safety & Essentials
            </h3>
            {FLAGS.map(({ label, name }) => (
              <label key={name} className={option}>
                <input
                  type="checkbox"
                  className={control}
                  checked={filters[name]}
                  onChange={(event) => onChange({ ...filters, [name]: event.target.checked })}
                />
                {label}
              </label>
            ))}
          </div>

          <div className="space-y-2">
            <h3 className={heading}>
              <Accessibility className="size-[1em]" /> Terrain & Access
            </h3>
            <fieldset className="space-y-1">
              <legend className="mb-1 font-bold">Surface Type</legend>
              {SURFACES.map(({ label, value }) => (
                <label key={value} className={option}>
                  <input
                    type="radio"
                    name="surface"
                    className={control}
                    checked={filters.t === value}
                    onChange={() => onChange({ ...filters, t: value })}
                  />
                  {label}
                </label>
              ))}
            </fieldset>
          </div>
        </div>

        <div className="p-4 sm:px-6 flex flex-wrap gap-2 justify-between items-center border-b">
          <Button variant="secondary" onClick={() => onChange(DEFAULT_FILTERS)}>
            Clear All Filters
          </Button>
          <SheetClose className={buttonVariants()}>Apply</SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}

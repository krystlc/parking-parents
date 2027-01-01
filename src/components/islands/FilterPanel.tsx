import { ListFilterPlus, Share2 } from "lucide-react";
import { railPart } from "../../lib/classes.ts";
import { DEFAULT_FILTERS, filterNames, type ParkFilters } from "../../lib/filters.ts";
import { Button, buttonVariants } from "../ui/button.tsx";
import { Sheet, SheetClose, SheetCloseIcon, SheetContent, SheetTitle, SheetTrigger } from "../ui/sheet.tsx";
import FilterFields, { type FilterProps } from "./FilterFields.tsx";

const TITLE = "Find Your Perfect Park";

/** `ShareScript.astro` has the click, and it also changes the text. */
function ShareButton({ filters, className }: { filters: ParkFilters; className?: string }) {
  return (
    <Button variant="outline" className={className} data-share={["Parks", ...filterNames(filters)].join(" · ")}>
      <Share2 className="shrink-0 size-4" />
      <span aria-live="polite">Share this list</span>
    </Button>
  );
}

/** The filters in the rail, always visible. It scrolls, because the page has the height of the screen. */
export function FilterRail({ filters, cities, onChange }: FilterProps) {
  return (
    <section data-filters aria-labelledby="filter-title" className={`${railPart} min-h-0 space-y-4 overflow-y-auto py-6`}>
      <h2 id="filter-title" className="text-headline-sm">
        {TITLE}
      </h2>
      <FilterFields filters={filters} cities={cities} onChange={onChange} />
      <Button variant="outline" className="w-full justify-center" onClick={() => onChange(DEFAULT_FILTERS)}>
        Clear All Filters
      </Button>
      <ShareButton filters={filters} className="w-full justify-center" />
    </section>
  );
}

/** The Filter button and its sheet. */
export function FilterPanel({ filters, cities, onChange }: FilterProps) {
  const active = filterNames(filters).length;
  return (
    <Sheet>
      <SheetTrigger data-filters className={buttonVariants({ variant: "outline" })}>
        <ListFilterPlus className="shrink-0 size-6 text-secondary" />
        Filter{active > 0 && ` (${active})`}
      </SheetTrigger>
      <SheetContent data-filters side="left">
        <div className="space-y-4 p-4 sm:px-6">
          <div className="flex justify-between items-center">
            <SheetTitle>{TITLE}</SheetTitle>
            <SheetCloseIcon />
          </div>
          <FilterFields filters={filters} cities={cities} onChange={onChange} />
        </div>
        <div className="p-4 sm:px-6 flex flex-wrap gap-2 justify-between items-center border-b">
          <Button variant="secondary" onClick={() => onChange(DEFAULT_FILTERS)}>
            Clear All Filters
          </Button>
          <ShareButton filters={filters} />
          <SheetClose className={`${buttonVariants()} ms-auto`}>Apply</SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}

import { ListFilterPlus } from "lucide-react";
import { railPart } from "../../lib/classes.ts";
import { DEFAULT_FILTERS } from "../../lib/filters.ts";
import { Button, buttonVariants } from "../ui/button.tsx";
import { Sheet, SheetClose, SheetCloseIcon, SheetContent, SheetTitle, SheetTrigger } from "../ui/sheet.tsx";
import FilterFields, { type FilterProps } from "./FilterFields.tsx";

const TITLE = "Find Your Perfect Park";

/** The filters in the rail, always visible. It scrolls, because the page has the height of the screen. */
export function FilterRail({ filters, onChange }: FilterProps) {
  return (
    <section data-filters aria-labelledby="filter-title" className={`${railPart} min-h-0 space-y-4 overflow-y-auto py-6`}>
      <h2 id="filter-title" className="text-headline-sm">
        {TITLE}
      </h2>
      <FilterFields filters={filters} onChange={onChange} />
      <Button variant="outline" className="w-full justify-center" onClick={() => onChange(DEFAULT_FILTERS)}>
        Clear All Filters
      </Button>
    </section>
  );
}

/** The Filter button and its sheet. */
export function FilterPanel({ filters, onChange }: FilterProps) {
  return (
    <Sheet>
      <SheetTrigger data-filters className={buttonVariants({ variant: "outline" })}>
        <ListFilterPlus className="shrink-0 size-6 text-secondary" />
        Filter
      </SheetTrigger>
      <SheetContent data-filters side="left">
        <div className="space-y-4 p-4 sm:px-6">
          <div className="flex justify-between items-center">
            <SheetTitle>{TITLE}</SheetTitle>
            <SheetCloseIcon />
          </div>
          <FilterFields filters={filters} onChange={onChange} />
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

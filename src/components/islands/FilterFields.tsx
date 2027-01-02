import { Accessibility, ChevronDown, Search, ShieldCheck } from "lucide-react";
import { FLAGS, SURFACES, type ParkFilters } from "../../lib/filters.ts";
import { Input, field } from "../ui/input.tsx";
import { optionVariants } from "../ui/option.ts";

const option = optionVariants({ variant: "row" });
const control = "size-4 shrink-0 accent-primary";
const heading = "flex items-center gap-1 text-label-lg text-on-surface";

export interface FilterProps {
  filters: ParkFilters;
  cities: string[];
  onChange: (filters: ParkFilters) => void;
}

/** The fields of the filters, for the rail and for the sheet. */
export default function FilterFields({ filters, cities, onChange }: FilterProps) {
  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute inset-y-0 start-3 my-auto size-5 text-on-surface-variant" />
        <Input
          type="text"
          aria-label="Search"
          placeholder="Search by park name or neighborhood..."
          value={filters.q}
          onChange={(event) => onChange({ ...filters, q: event.target.value })}
        />
      </div>

      <div className="relative">
        {/* The arrow of the browser is on the round border. The distances and the arrow do not become larger with large
            text, so that the name of the city has space. */}
        <select
          aria-label="City"
          className={`${field} appearance-none ps-[16px] pe-[36px]`}
          value={filters.c}
          onChange={(event) => onChange({ ...filters, c: event.target.value })}
        >
          <option value="">All cities</option>
          {cities.map((city) => (
            <option key={city}>{city}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute inset-y-0 end-[12px] my-auto size-[20px] text-on-surface-variant" />
      </div>

      <fieldset className="space-y-1">
        <legend className={`${heading} mb-2`}>
          <ShieldCheck className="size-4 shrink-0 text-primary" /> Safety & Essentials
        </legend>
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
      </fieldset>

      <fieldset className="space-y-1">
        <legend className="mb-2">
          <span className={heading}>
            <Accessibility className="size-4 shrink-0 text-secondary" /> Terrain & Access
          </span>
          <span className="text-label-sm text-on-surface-variant">Surface Type</span>
        </legend>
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
  );
}

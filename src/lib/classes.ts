// Class lists that the Astro files and the React islands share.

const BUTTON =
  "rounded-md font-medium inline-flex items-center transition-colors disabled:cursor-not-allowed disabled:opacity-75";

const BUTTON_VARIANTS = {
  solid:
    "text-inverted bg-primary hover:bg-primary/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
  soft: "text-primary bg-primary/10 hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-primary",
  softSecondary:
    "text-secondary bg-secondary/10 hover:bg-secondary/15 focus-visible:outline-2 focus-visible:outline-secondary",
  ghost: "text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary",
  link: "text-primary hover:text-primary/75 focus-visible:outline-2 focus-visible:outline-primary",
  outline:
    "ring ring-inset ring-accented text-default bg-default hover:bg-elevated focus:outline-none focus-visible:ring-2 focus-visible:ring-inverted",
  plain: "hover:bg-elevated focus-visible:outline-2 focus-visible:outline-primary",
};

const BUTTON_SIZES = {
  xs: "px-2 py-1 text-xs gap-1",
  sm: "px-2.5 py-1.5 text-xs gap-1.5",
  md: "px-2.5 py-1.5 text-sm gap-1.5",
  lg: "px-3 py-2 text-sm gap-2",
  xl: "px-3 py-2 text-base gap-2",
  icon: "p-1.5 text-sm gap-1.5",
};

export const button = (
  variant: keyof typeof BUTTON_VARIANTS = "solid",
  size: keyof typeof BUTTON_SIZES = "md",
) => `${BUTTON} ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]}`;

const BADGE_VARIANTS = {
  solid: "bg-primary text-inverted",
  soft: "bg-primary/10 text-primary",
  subtle: "bg-primary/10 text-primary ring ring-inset ring-primary/25",
  softInfo: "bg-info/10 text-info",
  subtleInfo: "bg-info/10 text-info ring ring-inset ring-info/25",
  softWarning: "bg-warning/10 text-warning",
  plain: "",
};

export const badge = (variant: keyof typeof BADGE_VARIANTS = "solid", shape = "rounded-md px-2 py-1") =>
  `font-medium inline-flex items-center text-xs gap-1 ${shape} ${BADGE_VARIANTS[variant]}`;

const CARD = "rounded-lg overflow-hidden ring ring-default divide-y divide-default";
export const card = `${CARD} bg-default`;
export const subtleCard = `${CARD} bg-elevated/50`;

export const container = "w-full max-w-(--ui-container) mx-auto px-4 sm:px-6 lg:px-8";

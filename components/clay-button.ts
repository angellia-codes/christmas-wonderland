const variants = {
  primary: "bg-red text-snow hover:bg-red-deep",
  secondary: "bg-forest text-snow hover:bg-forest-deep",
  soft: "bg-snow text-brown hover:bg-cream-deep",
} as const;

const sizes = {
  md: "min-h-12 px-6 text-base",
  lg: "min-h-14 px-8 text-lg",
} as const;

/** Class string for a tactile clay button; apply to <Link>, <a> or <button>. */
export function clayButton(
  variant: keyof typeof variants = "primary",
  size: keyof typeof sizes = "md",
) {
  return [
    "inline-flex items-center justify-center gap-2 rounded-btn font-display font-semibold tracking-wide",
    "clay transition-[transform,box-shadow,background-color] duration-150 ease-squish",
    "hover:-translate-y-0.5 active:translate-y-0.5 active:scale-[0.97] active:shadow-clay-pressed",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
  ].join(" ");
}

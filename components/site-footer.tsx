import { Heart } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-forest text-cream">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-4 py-8 text-center sm:flex-row sm:justify-between sm:text-left">
        <p className="font-display text-lg font-semibold">Create. Decorate. Capture. Share.</p>
        <p className="text-sm text-cream">
          Made with <Heart aria-label="love" className="inline size-4 fill-red text-red" /> in the
          Christmas village. No sign-up, ever.
        </p>
      </div>
    </footer>
  );
}

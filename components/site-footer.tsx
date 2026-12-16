import { Heart } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-forest text-cream">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-1.5 px-4 py-5 text-center sm:flex-row sm:justify-between sm:text-left">
        <p className="font-display text-base font-semibold">Create. Decorate. Capture. Share.</p>
        <div className="text-xs text-cream sm:text-right">
          <p>
            Made with <Heart aria-label="love" className="inline size-3.5 fill-red text-red" /> in the
            Christmas village. No sign-up, ever.
          </p>
          <p className="mt-0.5">Created by Angel Lee.</p>
        </div>
      </div>
    </footer>
  );
}

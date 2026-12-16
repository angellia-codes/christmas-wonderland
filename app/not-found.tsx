import type { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import { clayButton } from "@/components/clay-button";
import { Rudy } from "@/components/rudy";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-5 px-4 py-16 text-center">
      <Rudy message="Hmm, this path is all snowed in." bubble="top" className="relative mt-16 w-36" />
      <h1 className="text-[clamp(1.75rem,5vw,2.5rem)] font-semibold text-red">We can&apos;t find that page</h1>
      <p className="text-muted">It may have melted away, or the link has a typo. Let&apos;s head back to the village.</p>
      <Link href="/" className={clayButton("primary")}>
        <Home className="size-5" aria-hidden /> Back to the village
      </Link>
    </div>
  );
}

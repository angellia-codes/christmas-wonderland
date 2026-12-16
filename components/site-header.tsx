"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { Menu, X } from "lucide-react";
import { navLinks } from "@/lib/activities";
import { TwinkleLights } from "./twinkle-lights";

function Wordmark() {
  return (
    <Link href="/" className="group flex items-center gap-2 rounded-btn py-1" aria-label="Christmas Wonderland home">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" className="transition-transform duration-300 ease-squish group-hover:rotate-[18deg]">
        <path
          d="M17 3.5l3.9 8 8.6 1.2-6.3 6 1.5 8.6L17 23.2l-7.7 4.1 1.5-8.6-6.3-6 8.6-1.2z"
          fill="#F5C66A"
          stroke="#DFA83F"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <ellipse cx="14" cy="12.5" rx="2.2" ry="1.4" fill="#fff" opacity=".7" />
      </svg>
      <span className="font-display text-xl leading-none font-semibold text-red sm:text-2xl">
        Christmas <span className="text-forest">Wonderland</span>
      </span>
    </Link>
  );
}

const linkBase =
  "rounded-full px-3.5 py-2 font-display text-[15px] font-medium transition-colors duration-150";

export function SiteHeader() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <header className="sticky top-0 z-50 bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-20">
        <Wordmark />

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((l) => {
              const active = pathname === l.href;
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={`${linkBase} ${
                      active ? "bg-forest text-snow clay" : "text-brown hover:bg-snow hover:text-forest"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          type="button"
          onClick={() => dialog.current?.showModal()}
          className="grid size-12 place-items-center rounded-btn bg-snow text-brown clay transition-transform active:scale-95 xl:hidden"
          aria-label="Open menu"
          aria-haspopup="dialog"
        >
          <Menu aria-hidden="true" />
        </button>
      </div>
      <TwinkleLights className="-mt-1" />

      {/* Native dialog: focus trap, Esc to close and inert background for free. */}
      <dialog
        ref={dialog}
        aria-label="Menu"
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-0 ml-auto h-dvh max-h-none w-[min(22rem,88vw)] bg-transparent p-0 backdrop:bg-brown/30 open:animate-[sheet-in_.28s_var(--ease-squish)] xl:hidden"
      >
        <div className="flex h-full flex-col gap-6 overflow-y-auto rounded-l-panel bg-cream p-5 clay-float">
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-semibold text-forest">Where to?</span>
            <button
              type="button"
              onClick={close}
              className="grid size-12 place-items-center rounded-btn bg-snow text-brown clay active:scale-95"
              aria-label="Close menu"
            >
              <X aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile">
            <ul className="flex flex-col gap-2">
              {navLinks.map((l) => {
                const active = pathname === l.href;
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-13 items-center rounded-btn px-5 font-display text-lg font-medium clay transition-colors ${
                        active ? "bg-forest text-snow" : "bg-snow text-brown hover:text-forest"
                      }`}
                    >
                      {l.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </dialog>
    </header>
  );
}

"use client";

import Image from "next/image";
import { motion } from "motion/react";

type RudyProps = {
  /** Short hint shown in a speech bubble. */
  message?: string;
  /** Bubble side relative to Rudy. */
  bubble?: "left" | "right" | "top";
  /** Positioning + width classes for the wrapper, e.g. "relative w-40". */
  className?: string;
};

/** Rudy the clay reindeer: gentle bob plus an optional speech bubble that pops in. */
export function Rudy({ message, bubble = "left", className = "relative w-40" }: RudyProps) {
  const bubblePos = {
    left: "right-[78%] bottom-[62%] origin-bottom-right",
    right: "left-[78%] bottom-[62%] origin-bottom-left",
    top: "left-1/2 bottom-full -translate-x-1/2 origin-bottom mb-1",
  }[bubble];
  const tail = {
    left: "-right-1.5 bottom-3 rotate-45",
    right: "-left-1.5 bottom-3 rotate-45",
    top: "left-1/2 -bottom-1.5 -translate-x-1/2 rotate-45",
  }[bubble];

  return (
    <div className={className}>
      {message && (
        <motion.p
          role="status"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", bounce: 0.5, duration: 0.6, delay: 0.6 }}
          className={`absolute z-10 w-max max-w-[10.5rem] rounded-card bg-snow px-3.5 py-2 text-[13px] sm:max-w-[13rem] sm:px-4 sm:py-2.5 sm:text-sm font-semibold leading-snug text-brown clay-float ${bubblePos}`}
        >
          {message}
          <span aria-hidden="true" className={`absolute h-3 w-3 bg-snow ${tail}`} />
        </motion.p>
      )}
      <div className="animate-bob">
        <Image
          src="/images/rudy-wave.png"
          alt="Rudy the reindeer waving hello"
          width={640}
          height={640}
          sizes="(min-width: 640px) 180px, 120px"
          className="h-auto w-full drop-shadow-[0_14px_14px_rgb(89_68_58/0.22)]"
        />
      </div>
    </div>
  );
}

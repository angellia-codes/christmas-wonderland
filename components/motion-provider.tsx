"use client";

import { MotionConfig } from "motion/react";

/** Motion components skip transform animations for reduced-motion users. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

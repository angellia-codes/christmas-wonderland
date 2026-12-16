"use client";

import { useEffect } from "react";
import { track } from "@/lib/visitor";

/** Counts one visit per browser session. The sessionStorage flag also guards against effects re-running on back-navigation. */
export function VisitPing() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem("cw-visit-counted")) return;
      sessionStorage.setItem("cw-visit-counted", "1");
    } catch {
      return;
    }
    track("visit");
  }, []);
  return null;
}

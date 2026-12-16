import type { Metadata } from "next";
import { CookieStudio } from "@/features/loaders";

export const metadata: Metadata = { title: "Gingerbread Cookie Studio" };

export default function Page() {
  return <CookieStudio />;
}

import type { Metadata } from "next";
import { NutcrackerStudio } from "@/features/loaders";

export const metadata: Metadata = { title: "Decor your Nutcracker" };

export default function Page() {
  return <NutcrackerStudio />;
}

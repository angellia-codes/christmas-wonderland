import type { Metadata } from "next";
import { TreeStudio } from "@/features/loaders";

export const metadata: Metadata = { title: "Christmas Tree Studio" };

export default function Page() {
  return <TreeStudio />;
}

import type { Metadata } from "next";
import { CardStudio } from "@/features/loaders";

export const metadata: Metadata = { title: "Christmas Card Creator" };

export default function Page() {
  return <CardStudio />;
}

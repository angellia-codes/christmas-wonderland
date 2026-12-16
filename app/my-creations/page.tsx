import type { Metadata } from "next";
import { Gallery } from "@/features/gallery/gallery";

export const metadata: Metadata = { title: "My Creations" };

export default function Page() {
  return <Gallery />;
}

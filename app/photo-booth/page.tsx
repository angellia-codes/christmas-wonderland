import type { Metadata } from "next";
import { PhotoBooth } from "@/features/loaders";

export const metadata: Metadata = { title: "Christmas Photo Booth" };

export default function Page() {
  return <PhotoBooth />;
}

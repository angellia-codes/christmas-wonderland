import type { Metadata } from "next";
import { Passport } from "@/features/passport/passport";

export const metadata: Metadata = { title: "Christmas Passport" };

export default function Page() {
  return <Passport />;
}

import type { Metadata, Viewport } from "next";
import { MotionProvider } from "@/components/motion-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Snowfall } from "@/components/snowfall";
import { MusicPlayer } from "@/components/music-player";
import { VisitPing } from "@/components/visit-ping";
import { fontVariables } from "@/features/editor/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Christmas Wonderland", template: "%s · Christmas Wonderland" },
  description:
    "A little place to create Christmas magic. Decorate a tree, bake gingerbread, write cards and snap festive photos.",
};

export const viewport: Viewport = { themeColor: "#FFF8ED" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} h-full`}>
      <body className="flex min-h-full flex-col">
        <MotionProvider>
          <SiteHeader />
          <main className="flex flex-1 flex-col">{children}</main>
          <SiteFooter />
          <Snowfall />
          <MusicPlayer />
          <VisitPing />
        </MotionProvider>
      </body>
    </html>
  );
}

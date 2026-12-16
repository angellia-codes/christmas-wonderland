import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Activity } from "@/lib/activities";

export function ActivityCard({ activity }: { activity: Activity }) {
  return (
    <Link
      href={activity.href}
      className="group flex h-full flex-col rounded-panel bg-snow p-3 clay transition-[transform,box-shadow] duration-300 ease-squish hover:-translate-y-1.5 hover:scale-[1.015] hover:clay-float focus-visible:-translate-y-1.5 active:scale-[0.98]"
    >
      <div className={`relative grid aspect-[4/3] place-items-center overflow-hidden rounded-card ${activity.plate}`}>
        <div aria-hidden="true" className="absolute inset-0 bg-snowdots opacity-60" />
        <Image
          src={activity.image}
          alt=""
          width={320}
          height={320}
          sizes="(min-width: 1024px) 220px, (min-width: 640px) 40vw, 70vw"
          className="relative h-[88%] w-auto object-contain drop-shadow-[0_10px_10px_rgb(89_68_58/0.2)] transition-transform duration-500 ease-squish group-hover:-rotate-3 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-2 pt-4 pb-2">
        <h3 className="text-xl leading-tight font-semibold text-brown">{activity.name}</h3>
        <p className="text-[15px] leading-snug text-muted">{activity.description}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-3 font-display font-semibold text-red">
          Let&rsquo;s start
          <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

import { photoUrl } from "@/lib/photo";
import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { Event } from "@/lib/store";

export default function EventCard({ event, items, units }: { event: Event; items: number; units: number }) {
  return (
    <Link
      href={`/events/${event.id}`}
      className="card group relative flex aspect-[16/10] flex-col justify-end overflow-hidden transition-colors hover:border-gold/50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/30"
    >
      {event.image ? (
        <Image src={photoUrl(event.image)} alt="" fill sizes="(min-width:1024px) 380px, (min-width:640px) 50vw, 100vw" className="object-cover" />
      ) : (
        // No cover: logo-style ember → leaf glow
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(80%_90%_at_0%_0%,rgb(224_96_27/0.45),transparent_60%),radial-gradient(80%_90%_at_100%_100%,rgb(76_191_46/0.4),transparent_60%)]" />
      )}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
      <div className="relative flex flex-col gap-1 p-4 sm:p-5">
        {event.date && <span className="text-[13px] font-medium text-gold">{formatDate(event.date)}</span>}
        <h3 className="text-xl font-semibold tracking-tight text-white">{event.name}</h3>
        <span className="text-[13px] text-white/75">{items} {items === 1 ? "item" : "items"} · {units} units</span>
      </div>
    </Link>
  );
}

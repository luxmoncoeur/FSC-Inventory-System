import Image from "next/image";
import Link from "next/link";
import { photoUrl } from "@/lib/photo";

type Props = { href: string; title: string; eyebrow?: string; items: number; image?: string | null; logo?: boolean };

/** Card for an event (or the General inventory) on the dashboard. */
export default function EventCard({ href, title, eyebrow, items, image, logo }: Props) {
  return (
    <Link
      href={href}
      className="card group relative flex aspect-[16/10] flex-col justify-end overflow-hidden transition-colors hover:border-gold/50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/30"
    >
      {image ? (
        <>
          <Image src={photoUrl(image)} alt="" fill sizes="(min-width:1024px) 380px, (min-width:640px) 50vw, 100vw" className="object-cover" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
        </>
      ) : (
        <div aria-hidden className="bg-glow absolute inset-0" />
      )}
      {logo && (
        <Image src="/fsc-logo.png" alt="" width={120} height={120} className="absolute -right-4 -top-4 size-28 rounded-full opacity-25" />
      )}
      <div className={`relative flex flex-col gap-0.5 p-4 sm:p-5 ${image ? "text-white" : ""}`}>
        {eyebrow && <span className={`text-[13px] font-medium ${image ? "text-white/85" : "text-gold"}`}>{eyebrow}</span>}
        <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
        <span className={`text-[13px] ${image ? "text-white/75" : "text-muted"}`}>{items} {items === 1 ? "item" : "items"}</span>
      </div>
    </Link>
  );
}

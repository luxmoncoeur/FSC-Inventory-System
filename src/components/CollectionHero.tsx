import Image from "next/image";
import { photoUrl } from "@/lib/photo";
import type { Item } from "@/lib/store";

type Props = { eyebrow?: string; title: string; description?: string; image?: string | null; logo?: boolean; items: Item[]; children: React.ReactNode };

/** Header card for an event or the General inventory: title, counts, and action buttons (children). */
export default function CollectionHero({ eyebrow, title, description, image, logo, items, children }: Props) {
  const out = items.filter((i) => i.quantity === 0).length;
  return (
    <section className="card relative overflow-hidden">
      {image ? (
        <Image src={photoUrl(image)} alt="" fill priority sizes="(min-width:1152px) 1152px, 100vw" className="object-cover opacity-40" />
      ) : (
        <div aria-hidden className="bg-glow absolute inset-0" />
      )}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg/90 to-bg/30" />
      {logo && <Image src="/fsc-logo.png" alt="" width={160} height={160} className="absolute -right-6 -top-6 size-40 rounded-full opacity-20" />}
      <div className="relative flex flex-col gap-5 p-5 sm:p-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          {eyebrow && <p className="text-sm font-semibold text-gold">{eyebrow}</p>}
          <h1 className="text-brand mt-1 text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
          {description && <p className="mt-3 text-[15px] text-ink/85">{description}</p>}
          <p className="mt-3 text-sm text-muted">
            {items.length} {items.length === 1 ? "item" : "items"}
            {out > 0 && <span className="text-danger"> · {out} out of stock</span>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">{children}</div>
      </div>
    </section>
  );
}

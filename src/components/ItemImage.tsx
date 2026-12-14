import { photoUrl } from "@/lib/photo";
import Image from "next/image";

export default function ItemImage({ image, name, sizes, priority }: { image: string | null; name: string; sizes: string; priority?: boolean }) {
  if (!image)
    return (
      <div className="flex h-full w-full items-center justify-center bg-line/50 text-muted" aria-label="No photo">
        <svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" /><path d="m3 8 9 5 9-5M12 13v8" />
        </svg>
      </div>
    );
  return <Image src={photoUrl(image)} alt={name} fill sizes={sizes} priority={priority} className="object-cover" />;
}

export function StockBadge({ quantity }: { quantity: number }) {
  return quantity === 0 ? (
    <span className="w-fit rounded-full bg-danger/10 px-2 py-0.5 text-xs font-medium text-danger">Out of stock</span>
  ) : (
    <span className="w-fit rounded-full bg-line/70 px-2 py-0.5 text-xs font-medium tabular-nums text-ink">Qty {quantity}</span>
  );
}

import Link from "next/link";

export default function BackLink({ href = "/inventory", label = "Inventory" }: { href?: string; label?: string }) {
  return (
    <Link href={href} className="-ml-1 inline-flex w-fit items-center gap-1 py-2 text-[15px] font-medium text-accent hover:underline">
      <svg aria-hidden width="10" height="16" viewBox="0 0 10 16" fill="none"><path d="M8 2 2 8l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {label}
    </Link>
  );
}

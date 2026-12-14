"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const icon = {
  home: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9.5Z" />,
  list: <><rect x="3" y="4" width="18" height="16" rx="2.5" /><path d="M7 9h10M7 13h10M7 17h6" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
};

const TABS = [
  { href: "/", label: "Dashboard", icon: icon.home },
  { href: "/items/new", label: "Add item", icon: icon.plus, primary: true },
  { href: "/inventory", label: "Inventory", icon: icon.list },
] as const;

function useActive() {
  const path = usePathname();
  return (href: string) =>
    href === "/" ? path === "/" || path.startsWith("/events") || path === "/general"
    : href === "/items/new" ? path === "/items/new"
    : path.startsWith("/inventory") || (path.startsWith("/items/") && path !== "/items/new"); // viewing an item = inside Inventory
}

/** Desktop: links in the top bar. */
export function TopNav() {
  const isActive = useActive();
  return (
    <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
      {TABS.filter((t) => !("primary" in t)).map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={isActive(t.href) ? "page" : undefined}
          className={`rounded-full px-4 py-2 text-[15px] font-medium transition-colors ${isActive(t.href) ? "bg-line text-ink" : "text-muted hover:text-ink"}`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

/** Mobile: bottom tab bar (thumb reach). Hidden on form pages so the Save bar owns the bottom. */
export function TabBar() {
  const path = usePathname();
  const isActive = useActive();
  if (path === "/items/new" || path.endsWith("/edit")) return null;
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
      <ul className="mx-auto grid h-16 max-w-md grid-cols-3">
        {TABS.map((t) => {
          const active = isActive(t.href);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium ${active ? "text-accent" : "text-muted"}`}
              >
                {"primary" in t ? (
                  <span className="btn-primary flex size-9 items-center justify-center rounded-full">
                    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">{t.icon}</svg>
                  </span>
                ) : (
                  <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">{t.icon}</svg>
                )}
                {"primary" in t ? "Add" : t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

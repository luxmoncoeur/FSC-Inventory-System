import type { Metadata, Viewport } from "next";
import Image from "next/image";
import { Inter } from "next/font/google";
import Link from "next/link";
import { TabBar, TopNav } from "@/components/Nav";
import CommandMenu from "@/components/CommandMenu";
import LiveRefresh from "@/components/LiveRefresh";
import ThemeToggle from "@/components/ThemeToggle";
import { signOut } from "@/app/actions";
import { supabase } from "@/lib/supabase";
import "./globals.css";

// Inter (self-hosted webfont, close to Apple's SF Pro): same Apple-like look on iOS, Android and desktop.
const inter = Inter({ subsets: ["latin"], axes: ["opsz"], variable: "--font-inter" });
const fonts = inter.variable;

export const metadata: Metadata = {
  title: "FSC Inventory · FAITH Student Council",
  description: "General and event inventory of the FAITH Student Council.",
  icons: { icon: "/fsc-logo.png" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ec" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0906" },
  ],
  viewportFit: "cover",
};

// Applies a saved light/dark choice before first paint (no flash of the wrong theme).
const themeScript = `try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;
function Head() {
  return <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>;
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { data } = await (await supabase()).auth.getClaims();
  const email = data?.claims?.email as string | undefined;
  // Signed out: only the login page renders (proxy.ts redirects everything else there).
  if (!data?.claims)
    return (
      <html lang="en" className={`h-full antialiased ${fonts}`} suppressHydrationWarning>
        <Head />
        <body className="min-h-full font-sans"><main className="mx-auto max-w-6xl px-4 py-10">{children}</main></body>
      </html>
    );
  return (
    <html lang="en" className={`h-full antialiased ${fonts}`} suppressHydrationWarning>
        <Head />
      <body className="min-h-full font-sans">
        <header className="sticky top-0 z-20 border-b border-line bg-bg/75 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
            <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label="FSC Inventory, go to dashboard">
              <Image src="/fsc-logo.png" alt="" width={36} height={36} className="size-9 shrink-0 rounded-full ring-1 ring-gold/40" priority />
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="display truncate text-[21px]">FSC Inventory</span>
                <span className="eyebrow truncate text-muted">FAITH Student Council</span>
              </span>
            </Link>
            <TopNav />
            <div className="ml-auto flex items-center gap-2">
              <CommandMenu />
              <ThemeToggle />
              <form action={signOut}>
                <button type="submit" title={`Signed in as ${email}. Sign out`} aria-label="Sign out" className="flex size-10 items-center justify-center rounded-full border border-line bg-surface/70 text-muted transition-colors hover:text-ink">
                  <svg aria-hidden width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3" /></svg>
                </button>
              </form>
              <Link href="/items/new" className="btn btn-primary hidden h-10 px-4 text-sm md:inline-flex">
                <svg aria-hidden width="14" height="14" viewBox="0 0 14 14"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                Add item
              </Link>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pt-10 md:pb-16">{children}</main>
        <TabBar />
        <LiveRefresh />
      </body>
    </html>
  );
}

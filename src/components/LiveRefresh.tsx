"use client";

import { createBrowserClient } from "@supabase/ssr";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

/** Shows other members' changes as they happen (Supabase Realtime; tables are listed in supabase/realtime.sql). */
export default function LiveRefresh() {
  const router = useRouter();
  // Forms are left alone so a refresh can't disturb what someone is typing.
  const isForm = /\/(new|edit)$/.test(usePathname());

  useEffect(() => {
    if (isForm) return;
    const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
    let timer: ReturnType<typeof setTimeout>;
    // A bulk change sends one event per row: wait for the burst to end, then refresh once.
    const refresh = () => { clearTimeout(timer); timer = setTimeout(() => router.refresh(), 300); };
    const channel = sb.channel("db-changes").on("postgres_changes", { event: "*", schema: "public" }, refresh);
    let active = true;
    // Send the login token before joining, or RLS hides every change.
    sb.realtime.setAuth().then(() => { if (active) channel.subscribe(); });

    // Catch up on anything missed while the tab was asleep or offline.
    const onVisible = () => { if (document.visibilityState === "visible") refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      sb.removeChannel(channel);
    };
  }, [isForm, router]);

  return null;
}

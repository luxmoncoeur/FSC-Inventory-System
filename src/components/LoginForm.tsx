"use client";

import { useActionState } from "react";
import { signIn, type FormState } from "@/app/actions";

export default function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, {});
  return (
    <form action={action} className="flex w-full flex-col gap-3">
      {state.error && <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-[15px] font-medium text-danger">{state.error}</p>}
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Email</span>
        <input name="email" type="email" required autoComplete="email" className="field" />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Password</span>
        <input name="password" type="password" required autoComplete="current-password" className="field" />
      </label>
      <input type="hidden" name="next" value={next} />
      <button type="submit" disabled={pending} className="btn btn-primary mt-2 w-full">{pending ? "Signing in…" : "Sign in"}</button>
      <p className="text-center text-[13px] text-muted">No account? Ask the council admin to add you.</p>
    </form>
  );
}

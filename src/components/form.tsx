"use client";

import { photoUrl } from "@/lib/photo";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { FormState } from "@/app/actions";

type Action = (prev: FormState, fd: FormData) => Promise<FormState>;

/** Form shell: error banner, pending state, Cancel + Save footer (sticky on mobile). */
export function Form({ action: serverAction, cancelHref, submitLabel, children }: { action: Action; cancelHref: string; submitLabel: string; children: React.ReactNode }) {
  const [state, action, pending] = useActionState(serverAction, {});
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state.error) errorRef.current?.focus(); }, [state]);

  return (
    <form
      // onSubmit instead of action={}: React resets action forms, which would wipe input on a validation error.
      onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); }}
      className="flex flex-col gap-6"
    >
      {state.error && (
        <p ref={errorRef} tabIndex={-1} role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-[15px] font-medium text-danger outline-none">
          {state.error}
        </p>
      )}
      {children}
      <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-line bg-bg/85 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl sm:static sm:mx-0 sm:justify-end sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        <Link href={cancelHref} className="btn flex-1 border border-line bg-surface hover:bg-line/40 sm:flex-none">Cancel</Link>
        <button type="submit" disabled={pending} className="btn btn-primary flex-[2] sm:min-w-40 sm:flex-none">
          {pending ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col">
      <legend className="mb-2 px-1 text-[13px] font-semibold uppercase tracking-wide text-muted">{title}</legend>
      <div className="divide-y divide-line rounded-2xl border border-line bg-surface">{children}</div>
    </fieldset>
  );
}

export function Field({ label, hint, required, children }: { label: string; hint?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 p-4">
      <span className="text-[15px] font-medium">
        {label}{required && <span className="text-danger" aria-hidden> *</span>}
      </span>
      {children}
      {hint && <span className="text-[13px] text-muted">{hint}</span>}
    </label>
  );
}

/** Photo picker with preview; posts `image` (file) and `removeImage` ("1"). */
export function PhotoField({ current }: { current: string | null | undefined }) {
  const [preview, setPreview] = useState<string | null>(current ? photoUrl(current) : null);
  const [removed, setRemoved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview); }, [preview]);

  return (
    <div className="flex items-center gap-4 p-4">
      <div className="relative size-24 shrink-0 overflow-hidden rounded-xl border border-line bg-line/40 sm:size-28">
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element -- blob: previews can't go through next/image
          <img src={preview} alt="Selected photo" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="flex flex-col items-start gap-2">
        <label className="btn h-9 cursor-pointer border border-line bg-surface px-4 text-sm hover:bg-line/40 focus-within:ring-4 focus-within:ring-accent/25">
          {preview ? "Change photo" : "Add photo"}
          <input
            ref={fileRef}
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) { setPreview(URL.createObjectURL(f)); setRemoved(false); } }}
          />
        </label>
        {preview && (
          <button
            type="button"
            onClick={() => { if (fileRef.current) fileRef.current.value = ""; setPreview(null); setRemoved(true); }}
            className="px-1 text-sm font-medium text-danger hover:underline"
          >
            Remove
          </button>
        )}
        <p className="text-[13px] text-muted">JPG, PNG, WebP or GIF, up to 10 MB</p>
      </div>
      <input type="hidden" name="removeImage" value={removed ? "1" : ""} />
    </div>
  );
}

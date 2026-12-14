"use client";

import { useFormStatus } from "react-dom";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn border border-line bg-surface text-danger hover:bg-danger/5">
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}

export default function DeleteButton({ action, confirmText }: { action: () => Promise<void>; confirmText: string }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(confirmText)) e.preventDefault(); }}>
      <Submit />
    </form>
  );
}

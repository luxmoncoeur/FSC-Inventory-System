import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-3 py-24 text-center">
      <h1 className="text-2xl font-semibold">Item not found</h1>
      <p className="text-muted">It may have been deleted.</p>
      <Link href="/inventory" className="btn btn-primary mt-2">Back to inventory</Link>
    </div>
  );
}

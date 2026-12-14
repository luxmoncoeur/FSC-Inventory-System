import { getDb } from "@/lib/store";

export const dynamic = "force-dynamic";

// Data for the ⌘K palette (fetched each time it opens).
export async function GET() {
  return Response.json(await getDb());
}

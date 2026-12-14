/** "2026-03-14" -> "Mar 14, 2026" (parsed as a calendar date, no timezone shift). */
export const formatDate = (d: string) =>
  d ? new Date(`${d}T00:00:00Z`).toLocaleDateString("en-PH", { dateStyle: "medium", timeZone: "UTC" }) : "";

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "long",
    day: "2-digit",
    year: "numeric",
  });
}

export function formatId(id: number): string {
  return `#PromptOpt-${String(id).padStart(3, "0")}`;
}

export function normalizeText(text: string): string {
  const normalized = text.trim().replace(/\.+$/, "").trimEnd().toLowerCase();

  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function normalizeDescription(text: string): string {
  const normalized = text
    .trim()
    .replace(/[.!?]+$/, "")
    .trimEnd();

  if (!normalized) return "";

  return normalized.charAt(0).toUpperCase() + normalized.slice(1) + ".";
}

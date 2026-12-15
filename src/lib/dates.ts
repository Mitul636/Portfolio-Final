export function formatDateLabel(value: string | null, displayText?: string | null) {
  if (displayText) {
    return displayText;
  }

  if (!value) {
    return undefined;
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

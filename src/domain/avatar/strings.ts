export const avatarUrlMaxLength = 500;

export const avatarAllowedHostSuffixes = [".supabase.co", ".supabase.in"];

export const avatarAllowedHostnames = ["supabase.co", "supabase.in"];

export function isAllowedAvatarHost(hostname: string) {
  const host = hostname.toLowerCase();

  if (avatarAllowedHostnames.includes(host)) {
    return true;
  }

  return avatarAllowedHostSuffixes.some((suffix) => host.endsWith(suffix));
}

export function normalizeAvatarUrl(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();

  if (!trimmed) {
    return null;
  }

  if (trimmed.length > avatarUrlMaxLength) {
    return null;
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);

    if (url.protocol !== "https:") {
      return null;
    }

    if (!isAllowedAvatarHost(url.hostname)) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

export function isValidAvatarUrl(value: string | null | undefined) {
  return normalizeAvatarUrl(value) !== null;
}

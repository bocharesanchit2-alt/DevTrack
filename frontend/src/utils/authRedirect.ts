const DEFAULT_REDIRECT = "/dashboard";

const ALLOWED_PATHS = new Set([
  "/dashboard",
  "/issues",
]);

export function getSafeRedirect(
  destination: unknown
): string {
  if (typeof destination !== "string") {
    return DEFAULT_REDIRECT;
  }

  if (
    !destination.startsWith("/") ||
    destination.startsWith("//") ||
    destination.includes("\\")
  ) {
    return DEFAULT_REDIRECT;
  }

  try {
    const base = "https://devtrack.invalid";
    const url = new URL(destination, base);

    if (
      url.origin !== base ||
      !ALLOWED_PATHS.has(url.pathname)
    ) {
      return DEFAULT_REDIRECT;
    }

    return (
      url.pathname +
      url.search +
      url.hash
    );
  } catch {
    return DEFAULT_REDIRECT;
  }
}
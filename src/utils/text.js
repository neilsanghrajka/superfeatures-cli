export function toFeatureTitle(slug) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

export function sanitizeSlug(input) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ensureId(input) {
  if (!/^\d{4}$/.test(input)) {
    return null;
  }

  return input;
}

export function renderBranch(pattern, id, slug) {
  return pattern
    .replaceAll("{id}", id)
    .replaceAll("{slug}", slug);
}

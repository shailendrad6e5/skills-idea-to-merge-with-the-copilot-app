export type Bookmark = {
  url: string;
  slug: string;
};

const BASE62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const SLUG_PATTERN = /^mona-[0-9a-zA-Z]{4,12}$/;

export function normalizeBookmarkUrl(input: string): string {
  const value = input.trim();
  if (!value) {
    throw new Error('Enter a URL.');
  }

  const hasWebScheme = /^https?:/i.test(value);
  const hasUnsupportedScheme =
    /^[a-z][a-z\d+.-]*:/i.test(value) &&
    !hasWebScheme &&
    !/^[^/?#]+:\d+(?:[/?#]|$)/.test(value);

  if (hasUnsupportedScheme) {
    throw new Error('Use an HTTP or HTTPS URL.');
  }

  const candidate = hasWebScheme
    ? value
    : value.startsWith('//')
      ? `https:${value}`
      : `https://${value}`;
  const url = new URL(candidate);

  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) {
    throw new Error('Enter a valid HTTP or HTTPS URL.');
  }

  return url.toString();
}

export function parseBookmarks(serialized: unknown): Bookmark[] {
  if (typeof serialized !== 'string' || serialized.length === 0) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(serialized);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.flatMap((entry: unknown) => {
      if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
        return [];
      }

      const record = entry as Record<string, unknown>;
      if (
        typeof record.url !== 'string' ||
        typeof record.slug !== 'string' ||
        !SLUG_PATTERN.test(record.slug)
      ) {
        return [];
      }

      try {
        return [{ url: normalizeBookmarkUrl(record.url), slug: record.slug }];
      } catch {
        return [];
      }
    });
  } catch {
    return [];
  }
}

export function generateSlug(existingSlugs: Iterable<string> = []): string {
  const used = new Set(existingSlugs);

  for (let length = 4; length <= 12; length += 1) {
    const suffix = Array.from({ length }, () => {
      return BASE62[Math.floor(Math.random() * BASE62.length)];
    }).join('');
    const slug = `mona-${suffix}`;
    if (!used.has(slug)) {
      return slug;
    }
  }

  throw new Error('Could not generate a unique bookmark slug.');
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url} :: ${bookmark.slug}`;
}

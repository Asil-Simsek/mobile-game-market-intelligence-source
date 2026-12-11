export type StoreMetadata = {
  description: string;
  genres: string[];
  screenshots: string[];
};

type AppleLookupItem = {
  trackId?: number;
  description?: string;
  genres?: string[];
  primaryGenreName?: string;
  screenshotUrls?: string[];
  ipadScreenshotUrls?: string[];
};

function emptyMetadata(): StoreMetadata {
  return { description: "", genres: [], screenshots: [] };
}

function decodeEntities(value: string) {
  const named: Record<string, string> = {
    amp: "&",
    quot: '"',
    apos: "'",
    lt: "<",
    gt: ">",
    nbsp: " ",
  };

  return value.replace(/&(#x?[0-9a-f]+|amp|quot|apos|lt|gt|nbsp);/gi, (match, key: string) => {
    if (key.startsWith("#")) {
      const hexadecimal = key[1]?.toLowerCase() === "x";
      const digits = key.slice(hexadecimal ? 2 : 1);
      const code = Number.parseInt(digits, hexadecimal ? 16 : 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return named[key.toLowerCase()] ?? match;
  });
}

function uniqueStrings(values: unknown) {
  if (!Array.isArray(values)) return [];
  return values
    .filter((value): value is string => typeof value === "string" && value.trim().length > 0)
    .filter((value, index, items) => items.indexOf(value) === index);
}

export async function fetchAppleMetadata(country: string, ids: string[]) {
  const result = new Map<string, StoreMetadata>();
  if (!ids.length) return result;

  const endpoint = new URL("https://itunes.apple.com/lookup");
  endpoint.search = new URLSearchParams({
    id: ids.join(","),
    country,
    entity: "software",
    lang: "en_us",
  }).toString();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(endpoint, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) return result;

    const payload = (await response.json()) as { results?: AppleLookupItem[] };
    for (const item of payload.results ?? []) {
      if (!item.trackId) continue;
      const genres = uniqueStrings(item.genres).filter((genre) => genre.toLowerCase() !== "games");
      if (!genres.length && item.primaryGenreName && item.primaryGenreName.toLowerCase() !== "games") {
        genres.push(item.primaryGenreName);
      }
      result.set(String(item.trackId), {
        description: item.description?.trim() ?? "",
        genres,
        screenshots: uniqueStrings([...(item.screenshotUrls ?? []), ...(item.ipadScreenshotUrls ?? [])]).slice(0, 6),
      });
    }
  } catch {
    // The chart still works without enrichment. The classifier will explicitly
    // lower its confidence when it only has title/category signals.
  } finally {
    clearTimeout(timeout);
  }

  return result;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function findSoftwareApplication(value: unknown): Record<string, unknown> | null {
  if (Array.isArray(value)) {
    for (const child of value) {
      const found = findSoftwareApplication(child);
      if (found) return found;
    }
    return null;
  }
  if (!isRecord(value)) return null;

  const type = value["@type"];
  if (type === "SoftwareApplication" || (Array.isArray(type) && type.includes("SoftwareApplication"))) {
    return value;
  }

  for (const child of Object.values(value)) {
    const found = findSoftwareApplication(child);
    if (found) return found;
  }
  return null;
}

function parseGoogleJsonLd(html: string): StoreMetadata {
  const pattern = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(html))) {
    try {
      const raw = match[1].trim();
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw) as unknown;
      } catch {
        parsed = JSON.parse(decodeEntities(raw)) as unknown;
      }
      const app = findSoftwareApplication(parsed);
      if (!app) continue;

      const description = typeof app.description === "string" ? app.description.trim() : "";
      const genres = uniqueStrings(
        Array.isArray(app.genre)
          ? app.genre
          : [app.genre, app.applicationCategory],
      ).map((genre) => genre.replace(/^GAME[_\s-]*/i, "").replace(/_/g, " "));

      return { description, genres, screenshots: [] };
    } catch {
      // Continue with the next JSON-LD block when one block is malformed.
    }
  }

  return emptyMetadata();
}

async function fetchGoogleAppMetadata(appId: string, country: string) {
  const endpoint = new URL("https://play.google.com/store/apps/details");
  endpoint.search = new URLSearchParams({ id: appId, hl: "en", gl: country.toUpperCase() }).toString();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5_000);

  try {
    const response = await fetch(endpoint, {
      headers: {
        Accept: "text/html,application/xhtml+xml",
        "User-Agent": "Mozilla/5.0 (compatible; CrossGameMarketIntelligence/0.2)",
      },
      signal: controller.signal,
    });
    if (!response.ok) return emptyMetadata();
    return parseGoogleJsonLd(await response.text());
  } catch {
    return emptyMetadata();
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchGoogleMetadata(country: string, ids: string[]) {
  const result = new Map<string, StoreMetadata>();
  if (!ids.length) return result;

  let cursor = 0;
  const workers = Array.from({ length: Math.min(6, ids.length) }, async () => {
    while (cursor < ids.length) {
      const index = cursor;
      cursor += 1;
      const id = ids[index];
      result.set(id, await fetchGoogleAppMetadata(id, country));
    }
  });

  await Promise.all(workers);
  return result;
}

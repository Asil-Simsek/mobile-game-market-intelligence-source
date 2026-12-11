import { fetchGoogleTopFree } from "@/lib/google-play-chart";
import { analyzeGame, type GameIntelligence } from "@/lib/game-intelligence";
import { fetchAppleMetadata, fetchGoogleMetadata } from "@/lib/store-metadata";

export const dynamic = "force-dynamic";

const countryNames: Record<string, string> = {
  us: "ABD",
  tr: "Türkiye",
  se: "İsveç",
  br: "Brezilya",
  in: "Hindistan",
  id: "Endonezya",
  mx: "Meksika",
  gb: "Birleşik Krallık",
  de: "Almanya",
  jp: "Japonya",
};

type Store = "apple" | "google";

type MarketItem = {
  rank: number;
  id: string;
  name: string;
  developer: string;
  icon: string | null;
  url: string;
  score: number | null;
  genre: string;
  releaseDate: string | null;
  price: string;
  screenshots: string[];
  intelligence: GameIntelligence;
};

type AppleEntry = {
  "im:name"?: { label?: string };
  "im:image"?: Array<{ label?: string }>;
  "im:artist"?: { label?: string };
  "im:releaseDate"?: { label?: string };
  "im:price"?: { label?: string };
  id?: { label?: string; attributes?: { "im:id"?: string } };
  category?: { attributes?: { label?: string } };
};

function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "public, max-age=0, s-maxage=900, stale-while-revalidate=1800",
    },
  });
}

function decodeEntities(value: string) {
  const named: Record<string, string> = {
    amp: "&",
    quot: '"',
    apos: "'",
    lt: "<",
    gt: ">",
  };

  return value.replace(/&(#\d+|amp|quot|apos|lt|gt);/g, (match, key: string) => {
    if (key.startsWith("#")) {
      const code = Number(key.slice(1));
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return named[key] ?? match;
  });
}

async function fetchApple(country: string) {
  const feedUrl = `https://itunes.apple.com/${country}/rss/topfreeapplications/limit=50/genre=6014/json`;
  const response = await fetch(feedUrl, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Apple chart isteği ${response.status} koduyla başarısız oldu.`);
  }

  const payload = (await response.json()) as {
    feed?: {
      entry?: AppleEntry[];
      updated?: { label?: string };
    };
  };

  const entries = payload.feed?.entry ?? [];
  if (!entries.length) throw new Error("Apple chart boş döndü.");

  const ids = entries
    .map((entry) => entry.id?.attributes?.["im:id"])
    .filter((id): id is string => Boolean(id));
  const metadata = await fetchAppleMetadata(country, ids);

  const items: MarketItem[] = entries.map((entry, index) => {
    const id = entry.id?.attributes?.["im:id"] ?? `apple-${index}`;
    const name = entry["im:name"]?.label ?? "İsimsiz oyun";
    const developer = entry["im:artist"]?.label ?? "Bilinmiyor";
    const details = metadata.get(id);
    const genre = details?.genres.length
      ? details.genres.slice(0, 2).join(" · ")
      : entry.category?.attributes?.label ?? "Games";

    return {
      rank: index + 1,
      id,
      name,
      developer,
      icon: entry["im:image"]?.at(-1)?.label ?? null,
      url: entry.id?.label ?? feedUrl,
      score: null,
      genre,
      releaseDate: entry["im:releaseDate"]?.label ?? null,
      price: entry["im:price"]?.label ?? "Ücretsiz",
      screenshots: details?.screenshots ?? [],
      intelligence: analyzeGame({
        id,
        name,
        developer,
        genre,
        description: details?.description,
      }),
    };
  });

  return {
    store: "apple" as const,
    country,
    countryName: countryNames[country],
    chartLabel: "Top Free Games",
    rankKind: "chart" as const,
    retrievedAt: new Date().toISOString(),
    feedUpdatedAt: payload.feed?.updated?.label ?? null,
    source: {
      name: "Apple App Store RSS",
      url: `https://apps.apple.com/${country}/iphone/charts/6014?chart=top-free`,
      method: "Apple'ın herkese açık oyun sıralaması",
    },
    isFallback: false,
    items,
  };
}

function parseGooglePopular(html: string, country: string) {
  const marker = html.indexOf(">Browse popular games<");
  if (marker < 0) throw new Error("Google Play oyun listesi bulunamadı.");

  const start = html.lastIndexOf("<section", marker);
  const end = html.indexOf("</section>", marker);
  const section = html.slice(
    Math.max(0, start),
    end > marker ? end + 10 : marker + 160_000,
  );
  const items: MarketItem[] = [];
  const seen = new Set<string>();
  const cardPattern = /<a[^>]+href="\/store\/apps\/details\?id=([^&"]+)[^"]*"[^>]*>([\s\S]*?)<\/a>/g;
  let match: RegExpExecArray | null;

  while ((match = cardPattern.exec(section)) && items.length < 30) {
    const [, appId, card] = match;
    if (seen.has(appId)) continue;
    const title = card.match(/<div title="([^"]+)"/)?.[1];
    const icon = card.match(/<img[^>]+src="([^"]+)"/)?.[1];
    const rating = card.match(/aria-label="Rated ([0-9.]+) stars/)?.[1];
    if (!title) continue;

    seen.add(appId);
    items.push({
      rank: items.length + 1,
      id: appId,
      name: decodeEntities(title),
      developer: "Google Play",
      icon: icon ? decodeEntities(icon) : null,
      url: `https://play.google.com/store/apps/details?id=${encodeURIComponent(appId)}&hl=en&gl=${country.toUpperCase()}`,
      score: rating ? Number(rating) : null,
      genre: "Games",
      releaseDate: null,
      price: "—",
      screenshots: [],
      intelligence: analyzeGame({
        id: appId,
        name: decodeEntities(title),
        developer: "Google Play",
        genre: "Games",
      }),
    });
  }

  if (items.length < 5) throw new Error("Google Play oyun listesi ayrıştırılamadı.");
  return items;
}

async function fetchGooglePopular(country: string) {
  const pageUrl = `https://play.google.com/store/apps/category/GAME?hl=en&gl=${country.toUpperCase()}`;
  const response = await fetch(pageUrl, {
    headers: {
      Accept: "text/html,application/xhtml+xml",
      "User-Agent": "Mozilla/5.0 (compatible; CrossGameMarketIntelligence/0.1)",
    },
  });

  if (!response.ok) {
    throw new Error(`Google Play isteği ${response.status} koduyla başarısız oldu.`);
  }

  const html = await response.text();
  return {
    store: "google" as const,
    country,
    countryName: countryNames[country],
    chartLabel: "Popular Games",
    rankKind: "listing" as const,
    retrievedAt: new Date().toISOString(),
    feedUpdatedAt: null,
    source: {
      name: "Google Play public storefront",
      url: pageUrl,
      method: "Google Play'in herkese açık popüler oyun listesi",
    },
    isFallback: true,
    items: parseGooglePopular(html, country),
  };
}

async function fetchGoogle(country: string) {
  try {
    const apps = await fetchGoogleTopFree(country, 30);
    const metadata = await fetchGoogleMetadata(country, apps.map((app) => app.appId));

    const items: MarketItem[] = apps.map((app, index) => {
      const details = metadata.get(app.appId);
      const genre = details?.genres.length ? details.genres.slice(0, 2).join(" · ") : "Games";
      return {
        rank: index + 1,
        id: app.appId,
        name: app.title,
        developer: app.developer,
        icon: app.icon ?? null,
        url: app.url,
        score: Number.isFinite(app.score) ? app.score : null,
        genre,
        releaseDate: null,
        price: app.priceText ?? "—",
        screenshots: details?.screenshots ?? [],
        intelligence: analyzeGame({
          id: app.appId,
          name: app.title,
          developer: app.developer,
          genre,
          description: details?.description,
        }),
      };
    });

    return {
      store: "google" as const,
      country,
      countryName: countryNames[country],
      chartLabel: "Top Free Games",
      rankKind: "chart" as const,
      retrievedAt: new Date().toISOString(),
      feedUpdatedAt: null,
      source: {
        name: "Google Play public chart",
        url: `https://play.google.com/store/apps/category/GAME?hl=en&gl=${country.toUpperCase()}`,
        method: "Google Play'in herkese açık Top Free chart verisi",
      },
      isFallback: false,
      items,
    };
  } catch {
    return fetchGooglePopular(country);
  }
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const store = (params.get("store") ?? "apple") as Store;
  const country = (params.get("country") ?? "us").toLowerCase();

  if (store !== "apple" && store !== "google") {
    return json({ error: "Desteklenmeyen mağaza." }, 400);
  }
  if (!countryNames[country]) {
    return json({ error: "Desteklenmeyen ülke." }, 400);
  }

  try {
    const result = store === "apple" ? await fetchApple(country) : await fetchGoogle(country);
    return json(result);
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "Mağaza verisi alınamadı.";
    return json({ error: message }, 502);
  }
}

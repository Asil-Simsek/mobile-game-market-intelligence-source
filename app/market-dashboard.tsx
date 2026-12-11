"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  BrainCircuit,
  Database,
  Gamepad2,
  Globe2,
  Info,
  Layers3,
  MousePointer2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Workflow,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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
  intelligence: {
    engineVersion: string;
    primaryTheme: string;
    themes: string[];
    mechanics: string[];
    visualStyle: string;
    assetTypes: string[];
    perspective: string;
    controls: string[];
    coreLoop: string;
    productionComplexity: "Düşük" | "Orta" | "Yüksek" | "Çok yüksek";
    factoryFit: number;
    confidence: number;
    basis: "Kürasyon" | "Mağaza metadatası" | "Başlık / kategori";
    evidence: string[];
  };
};

type MarketResponse = {
  store: Store;
  country: string;
  countryName: string;
  chartLabel: string;
  rankKind: "chart" | "listing";
  retrievedAt: string;
  feedUpdatedAt: string | null;
  source: {
    name: string;
    url: string;
    method: string;
  };
  isFallback: boolean;
  items: MarketItem[];
};

const COMPLEXITY: Record<MarketItem["intelligence"]["productionComplexity"], string> = {
  "Düşük": "Low",
  "Orta": "Medium",
  "Yüksek": "High",
  "Çok yüksek": "Very high",
};

const BASIS: Record<MarketItem["intelligence"]["basis"], string> = {
  "Kürasyon": "Curated",
  "Mağaza metadatası": "Store metadata",
  "Başlık / kategori": "Title / category",
};

const countries = [
  { code: "us", name: "United States", flag: "🇺🇸" },
  { code: "tr", name: "Türkiye", flag: "🇹🇷" },
  { code: "se", name: "Sweden", flag: "🇸🇪" },
  { code: "br", name: "Brazil", flag: "🇧🇷" },
  { code: "in", name: "India", flag: "🇮🇳" },
  { code: "id", name: "Indonesia", flag: "🇮🇩" },
  { code: "mx", name: "Mexico", flag: "🇲🇽" },
  { code: "gb", name: "United Kingdom", flag: "🇬🇧" },
  { code: "de", name: "Germany", flag: "🇩🇪" },
  { code: "jp", name: "Japan", flag: "🇯🇵" },
] as const;

function formatDate(value: string | null, withTime = false) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: withTime ? undefined : "numeric",
    hour: withTime ? "2-digit" : undefined,
    minute: withTime ? "2-digit" : undefined,
  }).format(date);
}

function StoreGlyph({ store }: { store: Store }) {
  return (
    <span
      aria-hidden="true"
      className={
        store === "apple"
          ? "grid size-6 place-items-center rounded-md bg-white text-[11px] font-black text-slate-950"
          : "grid size-6 place-items-center rounded-md bg-[#9df3da] text-[11px] font-black text-[#07352c]"
      }
    >
      {store === "apple" ? "iOS" : "GP"}
    </span>
  );
}

function LoadingTable() {
  return (
    <div className="space-y-1 px-3 py-2" aria-label="Loading data">
      {Array.from({ length: 9 }).map((_, index) => (
        <div
          className="grid grid-cols-[48px_1fr_150px] items-center gap-3 border-b border-white/[0.06] py-3 last:border-0"
          key={index}
        >
          <Skeleton className="h-6 w-7 bg-white/10" />
          <div className="flex items-center gap-3">
            <Skeleton className="size-11 rounded-xl bg-white/10" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-40 bg-white/10" />
              <Skeleton className="h-3 w-24 bg-white/[0.07]" />
            </div>
          </div>
          <Skeleton className="h-4 w-28 justify-self-end bg-white/[0.07]" />
        </div>
      ))}
    </div>
  );
}

export function MarketDashboard() {
  const [store, setStore] = useState<Store>("apple");
  const [country, setCountry] = useState("us");
  const [data, setData] = useState<MarketResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedGame, setSelectedGame] = useState<MarketItem | null>(null);

  const selectedCountry = useMemo(
    () => countries.find((item) => item.code === country) ?? countries[0],
    [country],
  );

  const loadData = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/market?store=${store}&country=${country}&_=${Date.now()}`,
        { signal, cache: "no-store" },
      );
      const body = (await response.json()) as MarketResponse & { error?: string };
      if (!response.ok) {
        throw new Error(body.error ?? "Could not load store data.");
      }
      setData(body);
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setError(
        cause instanceof Error ? cause.message : "Could not load store data.",
      );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [country, store]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => void loadData(controller.signal), 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadData, refreshKey]);

  useEffect(() => {
    const timer = window.setInterval(
      () => setRefreshKey((key) => key + 1),
      15 * 60 * 1000,
    );
    return () => window.clearInterval(timer);
  }, []);

  const topGame = data?.items[0];

  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_12%_-10%,rgba(35,135,255,0.18),transparent_34%),radial-gradient(circle_at_92%_8%,rgba(55,230,183,0.10),transparent_28%)]" />

      <header className="relative border-b border-white/[0.07] bg-[#07111e]/80 backdrop-blur-xl">
        <div className="mx-auto flex min-h-16 max-w-[1480px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-xl border border-cyan-300/20 bg-cyan-300/10 shadow-[0_0_30px_rgba(34,211,238,0.12)]">
              <Gamepad2 className="size-5 text-cyan-200" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold tracking-tight text-white">
                Cross Game Factory
              </p>
              <p className="truncate text-xs text-slate-400">Market Intelligence · v0.2</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 text-sm text-slate-400 sm:flex">
            <span className="size-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_#6ee7b7]" />
            Refreshes automatically every 15 minutes
          </div>
        </div>
      </header>

      <div className="relative mx-auto max-w-[1480px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
        <section className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-cyan-200">
              <Sparkles className="size-4" />
              Live store view
            </div>
            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
              The pulse of the game market right now
            </h1>
            <p className="mt-2 max-w-2xl text-base leading-7 text-slate-400">
              Turn the live store charts into theme, mechanic and production profiles without spending tokens.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Tabs
              value={store}
              onValueChange={(value) => setStore(value as Store)}
              className="w-full sm:w-auto"
            >
              <TabsList className="h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.05] p-1 sm:w-auto">
                <TabsTrigger
                  value="apple"
                  className="h-9 rounded-lg px-4 text-slate-400 data-[state=active]:bg-white data-[state=active]:text-slate-950"
                >
                  iOS App Store
                </TabsTrigger>
                <TabsTrigger
                  value="google"
                  className="h-9 rounded-lg px-4 text-slate-400 data-[state=active]:bg-[#9df3da] data-[state=active]:text-[#07352c]"
                >
                  Google Play
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex gap-3">
            <Select value={country} onValueChange={setCountry}>
              <SelectTrigger
                aria-label="Select country"
                className="h-11 min-w-0 flex-1 rounded-xl border-white/[0.09] bg-white/[0.05] px-4 text-white shadow-none sm:w-auto sm:min-w-48 sm:flex-none"
              >
                <Globe2 className="size-4 text-slate-400" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-white/10 bg-[#101c2b] text-white">
                {countries.map((item) => (
                  <SelectItem
                    value={item.code}
                    key={item.code}
                    className="focus:bg-white/10 focus:text-white"
                  >
                    <span>{item.flag}</span>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant="outline"
              size="icon-lg"
              aria-label="Refresh data"
              title="Refresh data"
              onClick={() => setRefreshKey((key) => key + 1)}
              disabled={loading}
              className="rounded-xl border-white/[0.09] bg-white/[0.05] text-slate-300 shadow-none hover:bg-white/10 hover:text-white"
            >
              <RefreshCw className={loading ? "animate-spin" : ""} />
            </Button>
            </div>
          </div>
        </section>

        <section className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <article className="min-h-28 rounded-2xl border border-white/[0.07] bg-white/[0.045] p-4 shadow-[0_18px_50px_rgba(0,0,0,0.12)]">
            <p className="text-sm text-slate-400">#1 game</p>
            <div className="mt-3 flex items-center gap-3">
              {topGame?.icon ? (
                <img
                  src={topGame.icon}
                  alt=""
                  className="size-11 rounded-xl object-cover ring-1 ring-white/10"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="grid size-11 place-items-center rounded-xl bg-white/[0.06]">
                  <Gamepad2 className="size-5 text-slate-500" />
                </div>
              )}
              <div className="min-w-0">
                {loading && !topGame ? (
                  <Skeleton className="h-5 w-32 bg-white/10" />
                ) : (
                  <p className="truncate font-semibold text-white">{topGame?.name ?? "—"}</p>
                )}
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {topGame?.developer ?? "Waiting for the latest chart"}
                </p>
              </div>
            </div>
          </article>

          <article className="min-h-28 rounded-2xl border border-white/[0.07] bg-white/[0.045] p-4">
            <div className="flex items-start justify-between">
              <p className="text-sm text-slate-400">Tracked chart</p>
              <Database className="size-4 text-blue-300" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-white">
              {loading && !data ? "…" : `${data?.items.length ?? 0} games`}
            </p>
            <p className="mt-1 text-xs text-slate-500">{data?.chartLabel ?? "Top Free Games"}</p>
            <p className="mt-1 text-xs text-cyan-200/70">A Factory profile for every game</p>
          </article>

          <article className="min-h-28 rounded-2xl border border-white/[0.07] bg-white/[0.045] p-4">
            <div className="flex items-start justify-between">
              <p className="text-sm text-slate-400">Market</p>
              <Globe2 className="size-4 text-emerald-300" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-white">
              {selectedCountry.flag} {selectedCountry.name}
            </p>
            <p className="mt-1 text-xs text-slate-500">Country-specific store ranking</p>
          </article>

          <article className="min-h-28 rounded-2xl border border-white/[0.07] bg-white/[0.045] p-4">
            <div className="flex items-start justify-between">
              <p className="text-sm text-slate-400">Last fetched</p>
              <ShieldCheck className="size-4 text-cyan-300" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-white">
              {loading && !data ? "…" : formatDate(data?.retrievedAt ?? null, true)}
            </p>
            <p className="mt-1 truncate text-xs text-slate-500">
              {data?.source.name ?? (store === "apple" ? "Apple" : "Google Play")}
            </p>
          </article>
        </section>

        {data?.isFallback && !loading ? (
          <div className="mb-4 flex items-start gap-3 rounded-xl border border-amber-300/20 bg-amber-300/[0.07] px-4 py-3 text-sm leading-6 text-amber-100">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            The full Google Play chart service could not be reached; showing the official store’s “Popular games” list instead.
          </div>
        ) : null}

        <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a1523]/90 shadow-[0_24px_80px_rgba(0,0,0,0.22)]">
          <div className="flex flex-col justify-between gap-3 border-b border-white/[0.07] px-4 py-4 sm:flex-row sm:items-center sm:px-5">
            <div className="flex items-center gap-3">
              <StoreGlyph store={store} />
              <div>
                <h2 className="font-semibold text-white">
                  {data?.chartLabel ?? "Top Free Games"}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {selectedCountry.name} · {store === "apple" ? "iPhone" : "Android"}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="border border-violet-300/20 bg-violet-300/10 text-violet-100">
                <BrainCircuit className="mr-1 size-3" /> No tokens · Rules 0.1
              </Badge>
              <Badge className="border border-cyan-300/20 bg-cyan-300/10 text-cyan-100">
                Live source
              </Badge>
              <span className="text-xs text-slate-500" aria-live="polite">
                {data?.feedUpdatedAt
                  ? `Source updated: ${formatDate(data.feedUpdatedAt, true)}`
                  : "Current when fetched"}
              </span>
            </div>
          </div>

          {loading && !data ? <LoadingTable /> : null}

          {error && !loading ? (
            <div className="grid min-h-80 place-items-center px-6 py-12 text-center">
              <div className="max-w-md">
                <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-rose-400/10">
                  <AlertCircle className="size-6 text-rose-300" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white">Could not connect to the data source</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{error}</p>
                <Button
                  className="mt-5 rounded-xl bg-white text-slate-950 hover:bg-slate-200"
                  onClick={() => setRefreshKey((key) => key + 1)}
                >
                  <RefreshCw /> Try again
                </Button>
              </div>
            </div>
          ) : null}

          {data && (!error || loading) ? (
            <>
            <ul className={`divide-y divide-white/[0.06] md:hidden ${loading ? "opacity-50" : ""}`}>
              {data.items.map((item) => (
                <li key={`${store}-${item.id}-m`} className="px-4 py-4">
                  <div className="flex items-start gap-3">
                    <span
                      className={
                        item.rank <= 3
                          ? "grid size-8 shrink-0 place-items-center rounded-lg bg-cyan-300/10 font-mono text-sm font-semibold text-cyan-200"
                          : "grid size-8 shrink-0 place-items-center font-mono text-sm text-slate-500"
                      }
                    >
                      {item.rank.toString().padStart(2, "0")}
                    </span>
                    {item.icon ? (
                      <img
                        src={item.icon}
                        alt=""
                        className="size-12 shrink-0 rounded-xl object-cover ring-1 ring-white/10"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/[0.06]">
                        <Gamepad2 className="size-5 text-slate-500" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-100">{item.name}</p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">{item.developer}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                        {item.genre}
                        {item.score ? (
                          <><span>·</span><Star className="size-3 fill-amber-300 text-amber-300" />{item.score.toFixed(1)}</>
                        ) : null}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setSelectedGame(item)}
                        className="rounded-lg text-cyan-200 hover:bg-cyan-300/10 hover:text-cyan-100"
                        aria-label={`Open ${item.name} Factory profile`}
                      >
                        <Info />
                      </Button>
                      <Button
                        asChild
                        variant="ghost"
                        size="icon-sm"
                        className="rounded-lg text-slate-500 hover:bg-white/10 hover:text-white"
                      >
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${item.name} store page`}
                        >
                          <ArrowUpRight />
                        </a>
                      </Button>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-4 pl-11">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-200">
                        {item.intelligence.primaryTheme}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {item.intelligence.mechanics.slice(0, 3).join(" · ")}
                      </p>
                    </div>
                    <div className="w-24 shrink-0">
                      <div className="flex items-baseline justify-end gap-1">
                        <span className="font-mono text-base font-semibold text-emerald-200">
                          {item.intelligence.factoryFit}
                        </span>
                        <span className="text-xs text-slate-600">/100</span>
                      </div>
                      <Progress
                        value={item.intelligence.factoryFit}
                        className="mt-1.5 h-1.5 bg-white/[0.07] [&_[data-slot=progress-indicator]]:bg-emerald-300"
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto md:block">
            <Table className="min-w-[1260px]">
              <TableHeader>
                <TableRow className="border-white/[0.07] bg-white/[0.025] hover:bg-white/[0.025]">
                  <TableHead className="w-16 px-4 text-xs font-medium uppercase tracking-wider text-slate-500 sm:px-5">
                    Rank
                  </TableHead>
                  <TableHead className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Game
                  </TableHead>
                  <TableHead className="min-w-44 text-xs font-medium uppercase tracking-wider text-slate-500">
                    Theme
                  </TableHead>
                  <TableHead className="min-w-64 text-xs font-medium uppercase tracking-wider text-slate-500">
                    Mechanics
                  </TableHead>
                  <TableHead className="min-w-56 text-xs font-medium uppercase tracking-wider text-slate-500">
                    Asset style
                  </TableHead>
                  <TableHead className="w-32 text-xs font-medium uppercase tracking-wider text-slate-500">
                    Factory fit
                  </TableHead>
                  <TableHead className="w-24 px-4 text-right text-xs font-medium uppercase tracking-wider text-slate-500 sm:px-5">
                    Details
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className={loading ? "opacity-50" : "opacity-100"}>
                {data.items.map((item) => (
                  <TableRow
                    key={`${store}-${item.id}`}
                    className="group border-white/[0.06] hover:bg-white/[0.035]"
                  >
                    <TableCell className="px-4 py-3 sm:px-5">
                      <span
                        className={
                          item.rank <= 3
                            ? "grid size-8 place-items-center rounded-lg bg-cyan-300/10 font-mono text-sm font-semibold text-cyan-200"
                            : "grid size-8 place-items-center font-mono text-sm text-slate-500"
                        }
                      >
                        {item.rank.toString().padStart(2, "0")}
                      </span>
                    </TableCell>
                    <TableCell className="min-w-64 py-3">
                      <div className="flex items-center gap-3">
                        {item.icon ? (
                          <img
                            src={item.icon}
                            alt=""
                            className="size-11 shrink-0 rounded-xl object-cover ring-1 ring-white/10"
                            loading="lazy"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/[0.06]">
                            <Gamepad2 className="size-5 text-slate-500" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="max-w-80 truncate font-medium text-slate-100 group-hover:text-white">
                            {item.name}
                          </p>
                          <p className="mt-0.5 max-w-64 truncate text-xs text-slate-500">
                            {item.developer}
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                            {item.genre}
                            {item.score ? (
                              <><span>·</span><Star className="size-3 fill-amber-300 text-amber-300" />{item.score.toFixed(1)}</>
                            ) : null}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 align-top">
                      <p className="text-sm font-medium text-slate-200">
                        {item.intelligence.primaryTheme}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        {item.intelligence.themes.slice(0, 2).join(" · ")}
                      </p>
                    </TableCell>
                    <TableCell className="py-3 align-top">
                      <div className="flex max-w-72 flex-wrap gap-1.5">
                        {item.intelligence.mechanics.slice(0, 3).map((mechanic) => (
                          <span
                            key={mechanic}
                            className="rounded-md border border-white/[0.07] bg-white/[0.045] px-2 py-1 text-xs text-slate-300"
                          >
                            {mechanic}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 align-top">
                      <p className="text-sm text-slate-300">{item.intelligence.visualStyle}</p>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                        {item.intelligence.assetTypes.slice(0, 3).join(" · ")}
                      </p>
                    </TableCell>
                    <TableCell className="py-3 align-top">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-mono text-base font-semibold text-emerald-200">
                          {item.intelligence.factoryFit}
                        </span>
                        <span className="text-xs text-slate-600">/100</span>
                      </div>
                      <Progress
                        value={item.intelligence.factoryFit}
                        className="mt-2 h-1.5 bg-white/[0.07] [&_[data-slot=progress-indicator]]:bg-emerald-300"
                      />
                      <p className="mt-1.5 text-xs text-slate-500">
                        {COMPLEXITY[item.intelligence.productionComplexity]} production
                      </p>
                    </TableCell>
                    <TableCell className="px-4 text-right sm:px-5">
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setSelectedGame(item)}
                          className="rounded-lg text-cyan-200 hover:bg-cyan-300/10 hover:text-cyan-100"
                          aria-label={`Open ${item.name} Factory profile`}
                        >
                          <Info />
                        </Button>
                        <Button
                          asChild
                          variant="ghost"
                          size="icon-sm"
                          className="rounded-lg text-slate-500 hover:bg-white/10 hover:text-white"
                        >
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open ${item.name} store page`}
                          >
                            <ArrowUpRight />
                          </a>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </div>
            </>
          ) : null}

          <footer className="flex flex-col justify-between gap-2 border-t border-white/[0.07] bg-white/[0.02] px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-5">
            <p>Rank comes from the store; the Factory profile is an estimate from a token-free rules engine.</p>
            {data ? (
              <a
                href={data.source.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-slate-400 transition-colors hover:text-white"
              >
                Source: {data.source.name}
                <ArrowUpRight className="size-3" />
              </a>
            ) : null}
          </footer>
        </section>
      </div>

      <Sheet
        open={Boolean(selectedGame)}
        onOpenChange={(open) => {
          if (!open) setSelectedGame(null);
        }}
      >
        <SheetContent className="w-full overflow-y-auto border-white/[0.08] bg-[#081320] p-0 text-white sm:max-w-xl">
          {selectedGame ? (
            <>
              <SheetHeader className="border-b border-white/[0.07] px-5 py-5 pr-12 text-left">
                <div className="flex items-center gap-3">
                  {selectedGame.icon ? (
                    <img
                      src={selectedGame.icon}
                      alt=""
                      className="size-14 rounded-2xl object-cover ring-1 ring-white/10"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="grid size-14 place-items-center rounded-2xl bg-white/[0.06]">
                      <Gamepad2 className="size-6 text-slate-500" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <SheetTitle className="truncate text-xl text-white">{selectedGame.name}</SheetTitle>
                    <SheetDescription className="mt-1 text-slate-400">
                      #{selectedGame.rank} · {selectedGame.developer} · {selectedGame.genre}
                    </SheetDescription>
                  </div>
                </div>
              </SheetHeader>

              <div className="space-y-6 px-5 pb-8">
                <section className="mt-5 rounded-2xl border border-violet-300/15 bg-violet-300/[0.06] p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-violet-100">Analysis confidence</p>
                      <p className="mt-1 text-xs text-violet-200/60">
                        {BASIS[selectedGame.intelligence.basis]} · {selectedGame.intelligence.engineVersion}
                      </p>
                    </div>
                    <span className="font-mono text-xl font-semibold text-violet-100">
                      {selectedGame.intelligence.confidence}%
                    </span>
                  </div>
                  <Progress
                    value={selectedGame.intelligence.confidence}
                    className="mt-3 bg-white/10 [&_[data-slot=progress-indicator]]:bg-violet-300"
                  />
                </section>

                <section className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Primary theme</p>
                    <p className="mt-2 font-medium text-white">{selectedGame.intelligence.primaryTheme}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {selectedGame.intelligence.themes.map((theme) => (
                        <Badge key={theme} className="bg-cyan-300/10 text-cyan-100">{theme}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Visual / asset style</p>
                    <p className="mt-2 font-medium text-white">{selectedGame.intelligence.visualStyle}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{selectedGame.intelligence.perspective}</p>
                  </div>
                </section>

                <section>
                  <div className="mb-3 flex items-center gap-2">
                    <Workflow className="size-4 text-cyan-200" />
                    <h3 className="font-medium text-white">Mechanics</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedGame.intelligence.mechanics.map((mechanic) => (
                      <span key={mechanic} className="rounded-lg border border-white/[0.08] bg-white/[0.045] px-3 py-2 text-sm text-slate-200">
                        {mechanic}
                      </span>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.055] p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-cyan-200/60">Core loop</p>
                  <p className="mt-2 leading-7 text-cyan-50">{selectedGame.intelligence.coreLoop}</p>
                </section>

                <section>
                  <div className="mb-3 flex items-center gap-2">
                    <Layers3 className="size-4 text-emerald-200" />
                    <h3 className="font-medium text-white">Asset sets to produce</h3>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {selectedGame.intelligence.assetTypes.map((asset) => (
                      <div key={asset} className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5 text-sm text-slate-300">
                        {asset}
                      </div>
                    ))}
                  </div>
                </section>

                <section className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4">
                    <div className="flex items-center gap-2 text-slate-400">
                      <MousePointer2 className="size-4" />
                      <p className="text-xs font-medium uppercase tracking-wider">Controls</p>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-200">{selectedGame.intelligence.controls.join(" · ")}</p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Production verdict</p>
                    <div className="mt-2 flex items-end justify-between gap-4">
                      <div>
                        <p className="font-medium text-white">{COMPLEXITY[selectedGame.intelligence.productionComplexity]}</p>
                        <p className="mt-1 text-xs text-slate-500">Production complexity</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-xl font-semibold text-emerald-200">{selectedGame.intelligence.factoryFit}/100</p>
                        <p className="mt-1 text-xs text-slate-500">Factory fit</p>
                      </div>
                    </div>
                  </div>
                </section>

                {selectedGame.screenshots.length ? (
                  <section>
                    <h3 className="mb-3 font-medium text-white">Store screenshot references</h3>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                      {selectedGame.screenshots.slice(0, 4).map((screenshot) => (
                        <img
                          key={screenshot}
                          src={screenshot}
                          alt={`${selectedGame.name} store screenshot`}
                          className="h-56 w-auto shrink-0 rounded-xl border border-white/[0.08] object-cover"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                        />
                      ))}
                    </div>
                  </section>
                ) : null}

                <section className="rounded-xl border border-white/[0.06] bg-black/10 p-3 text-xs leading-5 text-slate-500">
                  <p>Evidence: {selectedGame.intelligence.evidence.join(" · ")}</p>
                  <p className="mt-1">This profile is generated deterministically from store metadata; no AI API or tokens are used.</p>
                </section>

                <Button asChild className="w-full rounded-xl bg-white text-slate-950 hover:bg-slate-200">
                  <a href={selectedGame.url} target="_blank" rel="noreferrer">
                    Open store page <ArrowUpRight />
                  </a>
                </Button>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </main>
  );
}

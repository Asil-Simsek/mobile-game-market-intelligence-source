import {
  KNOWN_GAMES,
  MECHANIC_RULES,
  THEME_RULES,
  VISUAL_RULES,
  type KeywordRule,
  type ProductionComplexity,
} from "@/data/game-taxonomy";

export type AnalysisBasis = "Kürasyon" | "Mağaza metadatası" | "Başlık / kategori";

export type GameIntelligence = {
  engineVersion: string;
  primaryTheme: string;
  themes: string[];
  mechanics: string[];
  visualStyle: string;
  assetTypes: string[];
  perspective: string;
  controls: string[];
  coreLoop: string;
  productionComplexity: ProductionComplexity;
  factoryFit: number;
  confidence: number;
  basis: AnalysisBasis;
  evidence: string[];
};

export type GameSignals = {
  id: string;
  name: string;
  developer: string;
  genre: string;
  description?: string | null;
};

type ScoredLabel = {
  label: string;
  score: number;
  evidence: string[];
};

const ENGINE_VERSION = "rules-0.1.0";

function normalize(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("en-US")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function containsKeyword(text: string, rawKeyword: string) {
  const isPrefix = rawKeyword.endsWith("*");
  const keyword = normalize(isPrefix ? rawKeyword.slice(0, -1) : rawKeyword);
  if (!keyword) return false;

  if (keyword.includes(" ")) {
    return ` ${text} `.includes(` ${keyword} `);
  }

  return text
    .split(" ")
    .some((token) => (isPrefix ? token.startsWith(keyword) : token === keyword));
}

function scoreRules(signals: GameSignals, rules: KeywordRule[]) {
  const fields = [
    { name: "başlık", text: normalize(signals.name), weight: 5 },
    { name: "kategori", text: normalize(signals.genre), weight: 3 },
    { name: "açıklama", text: normalize(signals.description ?? ""), weight: 1 },
  ];

  return rules
    .map((rule): ScoredLabel => {
      let score = 0;
      const evidence: string[] = [];

      for (const field of fields) {
        for (const keyword of rule.keywords) {
          if (!containsKeyword(field.text, keyword)) continue;
          score += field.weight;
          if (evidence.length < 3) evidence.push(`${field.name}: ${keyword.replace(/\*$/, "…")}`);
        }
      }

      return { label: rule.label, score, evidence };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.label.localeCompare(b.label, "tr"));
}

function findKnownGame(name: string) {
  const normalizedName = normalize(name);
  return KNOWN_GAMES.find((game) =>
    game.aliases.some((alias) => {
      const normalizedAlias = normalize(alias);
      return normalizedName === normalizedAlias || normalizedName.startsWith(`${normalizedAlias} `);
    }),
  );
}

function inferVisualStyle(
  visualMatches: ScoredLabel[],
  primaryTheme: string,
  mechanics: string[],
) {
  if (visualMatches[0]) return visualMatches[0].label;
  if (primaryTheme === "Kelime / Bilgi" || primaryTheme === "Kart / Masa oyunu") {
    return "2D UI / tipografi ağırlıklı";
  }
  if (primaryTheme === "Soyut / Geometrik" || mechanics.some((item) => item.includes("bulmaca") || item.includes("Blok") || item.includes("Sıralama"))) {
    return "Renkli minimal 2D/2.5D";
  }
  if (["Futbol", "Spor", "Araç / Trafik", "Savaş / Askerî"].includes(primaryTheme)) {
    return "Stilize 3D";
  }
  if (["Ev / Dekorasyon", "Moda / Güzellik", "Yemek / Restoran", "Hayvan / Evcil hayvan"].includes(primaryTheme)) {
    return "Renkli 2D/3D cartoon";
  }
  return "Stilize mobil oyun görseli";
}

function inferAssetTypes(primaryTheme: string, mechanics: string[]) {
  const joined = mechanics.join(" ");

  if (primaryTheme === "Soyut / Geometrik" || /Match|Tile|Blok|Sıralama|Sayı/.test(joined)) {
    return ["Oyun parçaları", "Grid/tahta", "Arka plan", "UI ikonları", "VFX"];
  }
  if (primaryTheme === "Kelime / Bilgi") {
    return ["Harf/sayı tile'ları", "Tipografi", "Tahta", "Kategori ikonları", "UI/VFX"];
  }
  if (primaryTheme === "Kart / Masa oyunu" || /Kart oyunu|Masa oyunu/.test(joined)) {
    return ["Kart/piyon setleri", "Oyun tahtası", "Masa/arka plan", "Avatarlar", "UI/VFX"];
  }
  if (primaryTheme === "Araç / Trafik" || /Sürüş|Yarış/.test(joined)) {
    return ["Araç modelleri", "Yol/pist kitleri", "Çevre prop'ları", "HUD", "VFX"];
  }
  if (primaryTheme === "Futbol" || primaryTheme === "Spor") {
    return ["Oyuncu/karakterler", "Saha/arena", "Spor ekipmanı", "Animasyonlar", "HUD/VFX"];
  }
  if (primaryTheme === "Ev / Dekorasyon") {
    return ["Oda sahneleri", "Mobilya/prop setleri", "Karakterler", "Ödül ikonları", "UI/VFX"];
  }
  if (primaryTheme === "Yemek / Restoran") {
    return ["Yemek item'ları", "Mutfak/tezgâh", "Müşteri karakterleri", "Cihaz/prop setleri", "UI/VFX"];
  }
  if (/Nişan|Dövüş|RPG|Hayatta/.test(joined)) {
    return ["Karakterler", "Silah/ekipman", "Çevre kitleri", "Animasyonlar", "HUD/VFX"];
  }
  return ["Karakterler", "Çevre/arka plan", "Etkileşimli prop'lar", "UI ikonları", "VFX"];
}

function inferPerspective(primaryTheme: string, mechanics: string[]) {
  const joined = mechanics.join(" ");
  if (/Match|Tile|Blok|Sıralama|Kelime|Sayı|Kart oyunu|Masa oyunu/.test(joined)) return "Sabit önden/üstten tahta görünümü";
  if (/Koşu|Platform/.test(joined)) return "Yan veya üçüncü şahıs takip kamerası";
  if (/Sürüş|Yarış/.test(joined)) return "Üçüncü şahıs takip kamerası";
  if (/Nişan|Battle royale/.test(joined)) return "Birinci/üçüncü şahıs 3D kamera";
  if (/Strateji|Tycoon|Craft/.test(joined)) return "Üstten/izometrik kamera";
  if (primaryTheme === "Ev / Dekorasyon") return "Sabit oda / izometrik görünüm";
  return "Sabit veya hafif hareketli mobil kamera";
}

function inferControls(mechanics: string[]) {
  const joined = mechanics.join(" ");
  if (/Nişan|Battle royale|Dövüş|Spor simülasyonu/.test(joined)) return ["Sanal joystick", "Aksiyon butonları"];
  if (/Sürüş|Yarış/.test(joined)) return ["Sanal direksiyon/joystick", "Gaz-fren butonları"];
  if (/Koşu/.test(joined)) return ["Swipe", "Dokunma"];
  if (/Blok|Sıralama|Birleştirme|Dekorasyon|Çizme/.test(joined)) return ["Sürükle-bırak", "Dokunma"];
  if (/Match|Tile|Kelime|Sayı|Kart|Masa/.test(joined)) return ["Dokunma", "Swipe"];
  return ["Dokunma"];
}

function inferCoreLoop(mechanics: string[]) {
  const joined = mechanics.join(" ");
  if (/Match-3|Tile eşleştirme/.test(joined)) return "Eşleştir → hedefi tamamla → ödül kazan → daha zor bölümü aç";
  if (/Blok yerleştirme/.test(joined)) return "Parçayı yerleştir → satır/alan temizle → seri ve skor büyüt → tekrar oyna";
  if (/Sıralama/.test(joined)) return "Objeleri taşı/sırala → düzeni çöz → bölümü bitir → yeni düzen aç";
  if (/Birleştirme/.test(joined)) return "Objeleri birleştir → üst seviye item üret → görev tamamla → alanı genişlet";
  if (/Koşu/.test(joined)) return "İlerle → engelden kaç ve topla → hedef/skor yap → karakteri güçlendir";
  if (/Sürüş|Yarış/.test(joined)) return "Sür/yariş → hedefi veya dereceyi tamamla → para kazan → araç/pist aç";
  if (/Nişan|Battle royale|Dövüş/.test(joined)) return "Maça gir → savaş ve hedefi tamamla → ödül/rank kazan → ekipmanı geliştir";
  if (/Strateji/.test(joined)) return "Kaynak üret → üs/birim geliştir → saldır/savun → yeni içerik aç";
  if (/Idle/.test(joined)) return "Üretimi başlat → bekle/topla → yükselt → daha hızlı üret";
  if (/Tycoon|Simülasyon/.test(joined)) return "Sistemi yönet → gelir/kaynak kazan → kapasiteyi geliştir → yeni alan aç";
  if (/Kelime|Sayı/.test(joined)) return "Soruyu çöz → puan/ödül kazan → zorluk ilerlet → günlük seriyi koru";
  if (/Kart oyunu|Masa oyunu/.test(joined)) return "Tur/maç oyna → stratejik hamle yap → kazan → masa/kart ilerlemesini büyüt";
  return "Kısa görevi oyna → ödül kazan → içerik/yükseltme aç → yeni göreve geç";
}

function inferComplexity(mechanics: string[], visualStyle: string): ProductionComplexity {
  const joined = mechanics.join(" ");
  if (/Battle royale|Sosyal çok oyunculu/.test(joined) && /Nişan|Spor simülasyonu|Keşif/.test(joined)) return "Çok yüksek";
  if (/Nişan|Spor simülasyonu|RPG|Strateji|Keşif/.test(joined) || visualStyle === "Gerçekçi 3D") return "Yüksek";
  if (/Koşu|Sürüş|Yarış|Birleştirme|Tycoon|Simülasyon|Dekorasyon|Kart oyunu|Masa oyunu/.test(joined)) return "Orta";
  return "Düşük";
}

function inferFactoryFit(mechanics: string[], complexity: ProductionComplexity) {
  const complexityBase: Record<ProductionComplexity, number> = {
    Düşük: 88,
    Orta: 68,
    Yüksek: 38,
    "Çok yüksek": 14,
  };
  const joined = mechanics.join(" ");
  let score = complexityBase[complexity];
  if (/Match|Tile|Blok|Sıralama|Kelime|Sayı|Dokunma/.test(joined)) score += 7;
  if (/Sosyal çok oyunculu/.test(joined)) score -= 10;
  return Math.max(0, Math.min(100, score));
}

export function analyzeGame(signals: GameSignals): GameIntelligence {
  const known = findKnownGame(signals.name);
  if (known) {
    return {
      engineVersion: ENGINE_VERSION,
      primaryTheme: known.primaryTheme,
      themes: known.themes,
      mechanics: known.mechanics,
      visualStyle: known.visualStyle,
      assetTypes: known.assetTypes,
      perspective: known.perspective,
      controls: known.controls,
      coreLoop: known.coreLoop,
      productionComplexity: known.productionComplexity,
      factoryFit: known.factoryFit,
      confidence: 96,
      basis: "Kürasyon",
      evidence: ["Bilinen oyun profili"],
    };
  }

  const themeMatches = scoreRules(signals, THEME_RULES);
  const mechanicMatches = scoreRules(signals, MECHANIC_RULES);
  const visualMatches = scoreRules(signals, VISUAL_RULES);
  const hasDescription = (signals.description?.trim().length ?? 0) >= 80;
  const primaryTheme = themeMatches[0]?.label ?? (signals.genre !== "Games" ? signals.genre : "Casual / Evrensel");
  const themes = themeMatches.slice(0, 3).map((item) => item.label);
  const mechanics = mechanicMatches.slice(0, 4).map((item) => item.label);

  if (!themes.length) themes.push(primaryTheme);
  if (!mechanics.length) {
    if (/puzzle|bulmaca/i.test(signals.genre)) mechanics.push("Casual bulmaca", "Bölüm ilerlemesi");
    else if (/action|aksiyon/i.test(signals.genre)) mechanics.push("Gerçek zamanlı aksiyon", "Bölüm/görev ilerlemesi");
    else if (/simulation|simülasyon/i.test(signals.genre)) mechanics.push("Simülasyon", "Yükseltme");
    else mechanics.push("Casual görev", "Bölüm ilerlemesi");
  }

  const visualStyle = inferVisualStyle(visualMatches, primaryTheme, mechanics);
  const productionComplexity = inferComplexity(mechanics, visualStyle);
  const evidence = [...themeMatches, ...mechanicMatches, ...visualMatches]
    .flatMap((item) => item.evidence)
    .filter((item, index, items) => items.indexOf(item) === index)
    .slice(0, 6);
  const matchCount = themeMatches.length + mechanicMatches.length + visualMatches.length;

  return {
    engineVersion: ENGINE_VERSION,
    primaryTheme,
    themes,
    mechanics,
    visualStyle,
    assetTypes: inferAssetTypes(primaryTheme, mechanics),
    perspective: inferPerspective(primaryTheme, mechanics),
    controls: inferControls(mechanics),
    coreLoop: inferCoreLoop(mechanics),
    productionComplexity,
    factoryFit: inferFactoryFit(mechanics, productionComplexity),
    confidence: hasDescription
      ? Math.min(90, 58 + matchCount * 4)
      : Math.min(68, 36 + matchCount * 5),
    basis: hasDescription ? "Mağaza metadatası" : "Başlık / kategori",
    evidence: evidence.length ? evidence : ["Genel kategori varsayımı"],
  };
}

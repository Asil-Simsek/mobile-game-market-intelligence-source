export type ProductionComplexity = "Düşük" | "Orta" | "Yüksek" | "Çok yüksek";

export type KeywordRule = {
  label: string;
  keywords: string[];
};

export type KnownGameProfile = {
  aliases: string[];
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
};

/**
 * TOKEN-FREE TEACHING FILE
 *
 * This is the only file that needs to grow when we teach the classifier new
 * themes, mechanics, visual styles or exact game profiles. A trailing `*`
 * means "match words beginning with this root" (for example `decorat*`).
 */
export const THEME_RULES: KeywordRule[] = [
  {
    label: "Futbol",
    keywords: ["football", "soccer", "futbol", "fifa", "efootball", "penalty", "goal", "fc mobile"],
  },
  {
    label: "Spor",
    keywords: ["sport*", "basketball", "nba", "tennis", "golf", "baseball", "cricket", "pool", "billiard"],
  },
  {
    label: "Araç / Trafik",
    keywords: ["car", "cars", "drive", "driving", "race", "racing", "traffic", "bus", "truck", "parking", "motorcycle", "moto", "vehicle"],
  },
  {
    label: "Suç / Şehir",
    keywords: ["crime", "criminal", "gang*", "mafia", "theft", "police", "prison", "city", "street"],
  },
  {
    label: "Savaş / Askerî",
    keywords: ["war", "army", "military", "soldier", "combat", "strike", "gun", "sniper", "battle royale"],
  },
  {
    label: "Fantastik / Büyü",
    keywords: ["fantasy", "magic", "wizard", "dragon", "knight", "dungeon", "kingdom", "hero*", "legend*", "rpg"],
  },
  {
    label: "Korku / Hayatta kalma",
    keywords: ["horror", "scary", "zombie", "survival", "monster", "haunted", "escape", "apocalypse"],
  },
  {
    label: "Uzay / Bilim kurgu",
    keywords: ["space", "galaxy", "planet", "alien", "sci fi", "spaceship", "starship", "cyber"],
  },
  {
    label: "Ev / Dekorasyon",
    keywords: ["home", "house", "room", "decorat*", "design", "makeover", "renovat*", "interior", "furniture"],
  },
  {
    label: "Moda / Güzellik",
    keywords: ["fashion", "dress", "makeup", "beauty", "salon", "stylist", "nail", "hair"],
  },
  {
    label: "Yemek / Restoran",
    keywords: ["food", "cook*", "kitchen", "restaurant", "chef", "cafe", "pizza", "burger", "cake", "bake*"],
  },
  {
    label: "Çiftlik / Doğa",
    keywords: ["farm", "harvest", "garden", "village", "island", "forest", "nature", "plant"],
  },
  {
    label: "Hayvan / Evcil hayvan",
    keywords: ["animal", "pet", "cat", "dog", "fish", "horse", "zoo", "puppy", "kitten", "talking tom"],
  },
  {
    label: "Aile / Günlük yaşam",
    keywords: ["family", "life", "baby", "school", "hospital", "doctor", "mom", "dad", "town", "story"],
  },
  {
    label: "Müzik / Dans",
    keywords: ["music", "song", "rhythm", "piano", "dance", "beat", "guitar"],
  },
  {
    label: "Kelime / Bilgi",
    keywords: ["word", "crossword", "quiz", "trivia", "sudoku", "brain", "spell*", "number"],
  },
  {
    label: "Kart / Masa oyunu",
    keywords: ["card", "cards", "solitaire", "poker", "chess", "ludo", "bingo", "domino", "mahjong", "monopoly", "board game"],
  },
  {
    label: "ASMR / Tatmin",
    keywords: ["asmr", "satisfying", "unbox*", "clean*", "slime", "relax*", "oddly satisfying"],
  },
  {
    label: "Sosyal sandbox",
    keywords: ["sandbox", "roblox", "avatar", "social", "metaverse", "create worlds", "user generated", "multiverse"],
  },
  {
    label: "Soyut / Geometrik",
    keywords: ["block", "tile", "color", "ball", "shape", "cube", "line", "rope", "pin", "bolt", "screw", "water sort"],
  },
];

export const MECHANIC_RULES: KeywordRule[] = [
  { label: "Match-3", keywords: ["match 3", "match three", "three matching", "swap and match"] },
  { label: "Tile eşleştirme", keywords: ["tile match*", "triple tile", "match tiles", "mahjong match"] },
  { label: "Blok yerleştirme", keywords: ["block puzzle", "place blocks", "fill the grid", "clear blocks", "brick puzzle"] },
  { label: "Sıralama", keywords: ["sort", "sorting", "organize", "goods", "shelf", "water sort", "seat", "bus jam"] },
  { label: "Birleştirme", keywords: ["merge", "combine", "fusion", "evolve", "matching pairs"] },
  { label: "Koşu / Runner", keywords: ["runner", "endless run", "run and", "dodge obstacles", "subway surfers"] },
  { label: "Platform", keywords: ["platformer", "platform game", "jump", "parkour"] },
  { label: "Sürüş", keywords: ["drive", "driving", "parking", "traffic", "car simulator", "bus simulator", "truck simulator"] },
  { label: "Yarış", keywords: ["race", "racing", "race against", "racer"] },
  { label: "Spor simülasyonu", keywords: ["football game", "soccer game", "basketball game", "sports simulation", "build your team"] },
  { label: "Nişan alma / Ateş", keywords: ["shoot", "shooter", "gun", "sniper", "aim", "fire weapon"] },
  { label: "Battle royale", keywords: ["battle royale", "last player", "survive the battlefield", "free fire", "pubg"] },
  { label: "Yakın dövüş", keywords: ["fight", "fighting", "brawl", "melee", "combat"] },
  { label: "RPG ilerleme", keywords: ["rpg", "role playing", "level up hero", "upgrade hero", "equip", "dungeon"] },
  { label: "Strateji / Üs kurma", keywords: ["strategy", "build a base", "base building", "defend", "tower defense", "army", "clan"] },
  { label: "Idle / Incremental", keywords: ["idle", "incremental", "afk", "offline rewards", "clicker"] },
  { label: "Tycoon / Yönetim", keywords: ["tycoon", "manage", "management", "business", "empire", "manager"] },
  { label: "Simülasyon", keywords: ["simulation", "simulator", "simulate", "virtual life"] },
  { label: "Fizik bulmacası", keywords: ["physics", "rope", "pin", "pull the pin", "draw a line", "trajectory"] },
  { label: "Kelime bulmacası", keywords: ["word puzzle", "crossword", "find words", "word search", "spell"] },
  { label: "Sayı bulmacası", keywords: ["sudoku", "number puzzle", "2048", "math puzzle"] },
  { label: "Gizli nesne", keywords: ["hidden object", "find objects", "spot the difference"] },
  { label: "Kart oyunu", keywords: ["card game", "solitaire", "poker", "collect cards", "deck"] },
  { label: "Masa oyunu", keywords: ["board game", "ludo", "chess", "domino", "monopoly", "bingo"] },
  { label: "Ritim / Zamanlama", keywords: ["rhythm", "music game", "tap to the beat", "piano tiles", "timing"] },
  { label: "Dekorasyon", keywords: ["decorat*", "design room", "makeover", "renovat*", "furnish"] },
  { label: "Karakter özelleştirme", keywords: ["customiz*", "avatar", "dress up", "makeup", "skin"] },
  { label: "Koleksiyon", keywords: ["collect", "collection", "unlock characters", "album", "cards collection"] },
  { label: "Craft / İnşa", keywords: ["craft", "build", "construct", "create", "minecraft", "sandbox"] },
  { label: "Sosyal çok oyunculu", keywords: ["multiplayer", "play with friends", "online players", "social", "pvp", "co op"] },
  { label: "Hayatta kalma", keywords: ["survival", "survive", "hunger", "craft to survive"] },
  { label: "Pişirme / Servis", keywords: ["cook", "cooking", "serve customers", "restaurant", "time management"] },
  { label: "Dokunma / Zamanlama", keywords: ["tap", "one touch", "timing", "tap and hold"] },
  { label: "Çizme / Boyama", keywords: ["draw", "drawing", "coloring", "paint"] },
  { label: "Keşif", keywords: ["explore", "open world", "adventure", "discover", "quest"] },
];

export const VISUAL_RULES: KeywordRule[] = [
  { label: "Pixel art", keywords: ["pixel", "8 bit", "16 bit", "retro graphics"] },
  { label: "Anime / Cel-shaded", keywords: ["anime", "manga", "cel shaded", "gacha"] },
  { label: "Gerçekçi 3D", keywords: ["realistic", "photorealistic", "console quality", "real world graphics"] },
  { label: "Low-poly 3D", keywords: ["low poly", "voxel", "blocky 3d"] },
  { label: "Stilize 3D", keywords: ["3d", "stylized", "colorful world", "cartoon 3d"] },
  { label: "2D çizgi film", keywords: ["cartoon", "2d characters", "hand drawn", "comic"] },
  { label: "2D illüstrasyon", keywords: ["illustrated", "illustration", "story art", "painted"] },
  { label: "Minimal geometrik", keywords: ["minimal", "clean design", "geometric", "blocks", "tiles"] },
  { label: "UI / Tipografi ağırlıklı", keywords: ["word", "crossword", "sudoku", "quiz", "cards", "solitaire"] },
  { label: "Parlak tactile 3D", keywords: ["asmr", "satisfying", "slime", "sort", "unbox"] },
];

export const KNOWN_GAMES: KnownGameProfile[] = [
  {
    aliases: ["roblox"],
    primaryTheme: "Sosyal sandbox",
    themes: ["Kullanıcı üretimi dünyalar", "Avatar / sosyal alan"],
    mechanics: ["UGC mini oyun platformu", "Sosyal çok oyunculu", "Karakter özelleştirme"],
    visualStyle: "Stilize 3D / low-poly çeşitlilik",
    assetTypes: ["3D avatarlar", "Modüler çevre kitleri", "Prop setleri", "UI ikonları", "Animasyonlar"],
    perspective: "Deneyime göre değişken 3D kamera",
    controls: ["Sanal joystick", "Aksiyon butonları", "Dokunma"],
    coreLoop: "Deneyim seç → oyna/sosyalleş → kazan → avatarı ve erişimi genişlet",
    productionComplexity: "Çok yüksek",
    factoryFit: 12,
  },
  {
    aliases: ["free fire", "garena free fire"],
    primaryTheme: "Savaş / Hayatta kalma",
    themes: ["Battle royale", "Modern silahlı çatışma"],
    mechanics: ["Battle royale", "Nişan alma / Ateş", "Loot", "Sosyal çok oyunculu"],
    visualStyle: "Stilize gerçekçi 3D",
    assetTypes: ["3D karakterler", "Silahlar", "Büyük harita", "Araçlar", "VFX", "HUD"],
    perspective: "Üçüncü şahıs takip kamerası",
    controls: ["Çift sanal joystick", "Aksiyon butonları", "Nişan sürükleme"],
    coreLoop: "Haritaya in → ekipman topla → savaş/alanı takip et → son kalan ol → kozmetik kazan",
    productionComplexity: "Çok yüksek",
    factoryFit: 8,
  },
  {
    aliases: ["block blast", "block blast!"],
    primaryTheme: "Soyut / Geometrik",
    themes: ["Renkli bloklar", "Rahatlatıcı bulmaca"],
    mechanics: ["Blok yerleştirme", "Satır/sütun temizleme", "Skor kovalamaca"],
    visualStyle: "Parlak, minimal 2D/2.5D geometrik",
    assetTypes: ["Blok parçaları", "Grid", "Arka plan", "UI ikonları", "Patlama/parıltı VFX"],
    perspective: "Sabit önden tahta görünümü",
    controls: ["Sürükle-bırak"],
    coreLoop: "Parçayı seç → gride yerleştir → çizgileri temizle → seri/skor büyüt",
    productionComplexity: "Düşük",
    factoryFit: 96,
  },
  {
    aliases: ["subway surfers"],
    primaryTheme: "Şehir / Sokak",
    themes: ["Grafiti", "Gençlik / kaçış"],
    mechanics: ["Koşu / Runner", "Engelden kaçma", "Koleksiyon", "Karakter özelleştirme"],
    visualStyle: "Renkli stilize 3D",
    assetTypes: ["3D karakterler", "Modüler ray/şehir parçaları", "Engeller", "Collectible'lar", "VFX", "UI"],
    perspective: "Üçüncü şahıs takip kamerası",
    controls: ["Sağa/sola swipe", "Yukarı/aşağı swipe", "Dokunma"],
    coreLoop: "Koş → engellerden kaç → coin/güçlendirici topla → skor ve karakter geliştir",
    productionComplexity: "Orta",
    factoryFit: 73,
  },
  {
    aliases: ["ludo king"],
    primaryTheme: "Kart / Masa oyunu",
    themes: ["Klasik Ludo", "Aile / sosyal rekabet"],
    mechanics: ["Masa oyunu", "Zar", "Sıra tabanlı ilerleme", "Sosyal çok oyunculu"],
    visualStyle: "Renkli 2D tahta ve UI",
    assetTypes: ["Oyun tahtası", "Piyonlar", "Zar", "Avatarlar", "UI/VFX"],
    perspective: "Sabit üstten tahta görünümü",
    controls: ["Dokunma"],
    coreLoop: "Zar at → piyon seç → güvenli ilerle/rakibi kır → tüm piyonları bitir",
    productionComplexity: "Orta",
    factoryFit: 78,
  },
  {
    aliases: ["royal match"],
    primaryTheme: "Krallık / Dekorasyon",
    themes: ["Saray", "Renkli casual"],
    mechanics: ["Match-3", "Güçlendirici kombinasyonu", "Alan yenileme"],
    visualStyle: "Parlak 2D/3D cartoon",
    assetTypes: ["Match-3 taşları", "Booster/VFX", "Kral karakteri", "Saray alanları", "UI"],
    perspective: "Sabit önden bulmaca tahtası",
    controls: ["Dokunma", "Swipe"],
    coreLoop: "Taşları eşleştir → hedefi tamamla → yıldız/ödül kazan → alanı geliştir",
    productionComplexity: "Orta",
    factoryFit: 84,
  },
  {
    aliases: ["candy crush", "candy crush saga"],
    primaryTheme: "Şeker / Fantastik",
    themes: ["Tatlılar", "Renkli casual dünya"],
    mechanics: ["Match-3", "Hamle limitli hedef", "Booster", "Harita ilerlemesi"],
    visualStyle: "Parlak 2D casual",
    assetTypes: ["Şeker taşları", "Grid/engeller", "Booster'lar", "Harita", "Karakterler", "VFX/UI"],
    perspective: "Sabit önden bulmaca tahtası",
    controls: ["Swipe", "Dokunma"],
    coreLoop: "Taşları eşleştir → bölüm hedefini tamamla → ödül kazan → yeni bölüme ilerle",
    productionComplexity: "Orta",
    factoryFit: 86,
  },
  {
    aliases: ["brawl stars"],
    primaryTheme: "Stilize arena savaşı",
    themes: ["Kahramanlar", "Takım rekabeti"],
    mechanics: ["Arena çatışması", "Nişan alma / Ateş", "Kahraman koleksiyonu", "Sosyal çok oyunculu"],
    visualStyle: "Renkli stilize 3D",
    assetTypes: ["3D kahramanlar", "Arena kitleri", "Silah/projeler", "VFX", "HUD/UI"],
    perspective: "Üstten eğik arena kamerası",
    controls: ["Çift sanal joystick", "Aksiyon butonları"],
    coreLoop: "Mod/kahraman seç → kısa maçı oyna → kupa/kaynak kazan → kahramanı geliştir",
    productionComplexity: "Çok yüksek",
    factoryFit: 22,
  },
  {
    aliases: ["pubg mobile", "pubg"],
    primaryTheme: "Askerî hayatta kalma",
    themes: ["Battle royale", "Taktik savaş"],
    mechanics: ["Battle royale", "Nişan alma / Ateş", "Loot", "Araç sürüşü", "Sosyal çok oyunculu"],
    visualStyle: "Gerçekçi 3D",
    assetTypes: ["3D karakterler", "Silahlar", "Araçlar", "Büyük çevre", "Animasyon/VFX", "HUD"],
    perspective: "Birinci/üçüncü şahıs kamera",
    controls: ["Çift sanal joystick", "Nişan sürükleme", "Çoklu aksiyon butonları"],
    coreLoop: "Haritaya in → loot yap → savaş/konumlan → hayatta kal → rank/kozmetik kazan",
    productionComplexity: "Çok yüksek",
    factoryFit: 5,
  },
  {
    aliases: ["monopoly go", "monopoly go!"],
    primaryTheme: "Masa oyunu / Şehir kurma",
    themes: ["Monopoly", "Sosyal ekonomi"],
    mechanics: ["Zar", "Tahta ilerlemesi", "Koleksiyon", "Şehir geliştirme", "Sosyal etkinlik"],
    visualStyle: "Parlak stilize 3D/2D hibrit",
    assetTypes: ["3D tahta/şehirler", "Piyonlar", "Kart/sticker", "Karakterler", "VFX/UI"],
    perspective: "İzometrik tahta görünümü",
    controls: ["Dokunma"],
    coreLoop: "Zar at → tahtada ilerle → para/sticker kazan → landmark geliştir → etkinliğe katıl",
    productionComplexity: "Yüksek",
    factoryFit: 48,
  },
  {
    aliases: ["minecraft"],
    primaryTheme: "Sandbox / Keşif",
    themes: ["Voxel dünya", "Hayatta kalma / yaratıcılık"],
    mechanics: ["Craft / İnşa", "Keşif", "Hayatta kalma", "Sosyal çok oyunculu"],
    visualStyle: "Voxel / blok tabanlı 3D",
    assetTypes: ["Voxel çevre", "Bloklar", "Karakter/mob", "Eşyalar", "Animasyon/VFX", "UI"],
    perspective: "Birinci/üçüncü şahıs kamera",
    controls: ["Çift sanal joystick", "Dokunma ve aksiyon butonları"],
    coreLoop: "Keşfet → kaynak topla → craft/inşa et → hayatta kal → dünyayı genişlet",
    productionComplexity: "Çok yüksek",
    factoryFit: 10,
  },
  {
    aliases: ["ea sports fc", "fc mobile", "efootball"],
    primaryTheme: "Futbol",
    themes: ["Profesyonel futbol", "Takım kurma"],
    mechanics: ["Spor simülasyonu", "Maç kontrolü", "Takım/kart koleksiyonu", "Sosyal çok oyunculu"],
    visualStyle: "Gerçekçi 3D yayın estetiği",
    assetTypes: ["3D oyuncular", "Stadyumlar", "Formalar", "Top/VFX", "Kartlar", "HUD/UI"],
    perspective: "Yayın tipi saha kamerası",
    controls: ["Sanal joystick", "Pas/şut/koşu butonları", "Swipe"],
    coreLoop: "Takım kur → maç oyna → kaynak/oyuncu kazan → kadroyu geliştir → lige ilerle",
    productionComplexity: "Çok yüksek",
    factoryFit: 6,
  },
  {
    aliases: ["8 ball pool"],
    primaryTheme: "Spor / Bilardo",
    themes: ["Bilardo salonu", "Rekabet"],
    mechanics: ["Fizik tabanlı nişan", "Sıra tabanlı maç", "Sosyal çok oyunculu"],
    visualStyle: "Stilize gerçekçi 3D masa",
    assetTypes: ["Bilardo masaları", "Toplar", "Istakalar", "Avatar/rozet", "VFX/UI"],
    perspective: "Üstten eğik masa görünümü",
    controls: ["Sürükleyerek nişan", "Güç slider'ı", "Dokunma"],
    coreLoop: "Masa seç → nişan/güç ayarla → maçı kazan → coin/ıstaka geliştir",
    productionComplexity: "Orta",
    factoryFit: 61,
  },
  {
    aliases: ["my talking tom", "talking tom"],
    primaryTheme: "Evcil hayvan / Günlük yaşam",
    themes: ["Konuşan kedi", "Bakım ve mini oyun"],
    mechanics: ["Sanal evcil hayvan", "Bakım", "Karakter özelleştirme", "Mini oyunlar"],
    visualStyle: "Renkli stilize 3D cartoon",
    assetTypes: ["3D karakter", "Kıyafetler", "Oda/prop setleri", "Yiyecekler", "Animasyon/VFX", "UI"],
    perspective: "Sabit önden oda görünümü",
    controls: ["Dokunma", "Sürükle-bırak"],
    coreLoop: "Karakterin ihtiyacını gider → mini oyun oyna → para kazan → eşya/kıyafet aç",
    productionComplexity: "Orta",
    factoryFit: 65,
  },
];

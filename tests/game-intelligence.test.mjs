import assert from "node:assert/strict";
import test, { after } from "node:test";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const vite = await createServer({
  appType: "custom",
  configFile: false,
  root,
  resolve: { alias: { "@": root } },
  server: { middlewareMode: true },
});

after(async () => {
  await vite.close();
});

const { analyzeGame } = await vite.ssrLoadModule("/lib/game-intelligence.ts");

test("uses the reviewed profile for a known game", () => {
  const profile = analyzeGame({
    id: "block-blast",
    name: "Block Blast!",
    developer: "Hungry Studio",
    genre: "Puzzle",
  });

  assert.equal(profile.basis, "Kürasyon");
  assert.equal(profile.primaryTheme, "Soyut / Geometrik");
  assert.ok(profile.mechanics.includes("Blok yerleştirme"));
  assert.equal(profile.factoryFit, 96);
});

test("classifies an unknown sorting game from public metadata", () => {
  const profile = analyzeGame({
    id: "sample-sort",
    name: "Water Sort Color Puzzle",
    developer: "Example Studio",
    genre: "Puzzle · Casual",
    description: "Sort colorful water into matching bottles. Drag and organize every color to complete increasingly difficult puzzle levels.",
  });

  assert.equal(profile.basis, "Mağaza metadatası");
  assert.ok(profile.mechanics.includes("Sıralama"));
  assert.ok(profile.assetTypes.includes("Oyun parçaları"));
  assert.ok(profile.factoryFit >= 80);
});

test("marks networked battle royale production as very complex", () => {
  const profile = analyzeGame({
    id: "sample-battle",
    name: "Last Zone Battle Royale",
    developer: "Example Studio",
    genre: "Action",
    description: "A multiplayer shooter where online players loot weapons, aim, shoot and survive the battlefield as the last player.",
  });

  assert.ok(profile.mechanics.includes("Battle royale"));
  assert.ok(profile.mechanics.includes("Nişan alma / Ateş"));
  assert.equal(profile.productionComplexity, "Çok yüksek");
  assert.ok(profile.factoryFit < 20);
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const context = { window: {}, URL };
vm.createContext(context);
vm.runInContext(readFileSync(new URL("./listings.js", import.meta.url), "utf8"), context);
const listings = context.window.LocatifListings;

const criteria = listings.criteriaFrom({ price: 160000, surface: 42, rooms: 2 }, { name: "Wazemmes" });
assert.equal(criteria.priceMax, 168000);
assert.equal(criteria.surfaceMin, 36);
assert.equal(criteria.surfaceMax, 48);
assert.equal(criteria.place, "Wazemmes");

const searches = listings.searches(criteria);
assert.equal(searches.length, 14);
const leboncoin = searches.find((item) => item.name === "Leboncoin");
assert.match(leboncoin.href, /category=9/);
assert.match(leboncoin.href, /price=min-168000/);
assert.match(leboncoin.href, /square=36-48/);
assert.match(leboncoin.href, /rooms=2-2/);
const bienici = searches.find((item) => item.name === "Bien’ici");
assert.match(bienici.href, /prix-max=168000/);
assert.match(bienici.href, /surface-min=36/);
assert.match(bienici.href, /surface-max=48/);
const pap = searches.find((item) => item.name === "PAP");
assert.equal(pap.href, "https://www.pap.fr/annonce/vente-appartements-lille-g43627-jusqu-a-168000-euros-entre-36-et-48-m2-2-pieces");
const studio = listings.searches(listings.criteriaFrom({ price: 110000, surface: 22, rooms: 1 }, null));
assert.match(studio.find((item) => item.name === "PAP").href, /vente-studios-lille-g43627-jusqu-a-115500-euros/);
for (const item of searches) {
  assert.match(item.href, /^https:\/\//);
}

const ranked = listings.rankSales([
  { date: "2024-01-01", price: 220000, surface: 70, rooms: 4, distance: 200, address: "LOIN" },
  { date: "2025-06-01", price: 150000, surface: 41, rooms: 2, distance: 80, address: "PROCHE" },
  { date: "2025-02-01", price: 155000, surface: 44, rooms: 2, distance: 120, address: "AUSSI" }
], criteria);
assert.equal(ranked[0].address, "PROCHE");
assert.ok(ranked[0].score > ranked[2].score);

console.log("listings tests ok");

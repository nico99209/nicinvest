import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const context = { window: {}, AbortSignal, fetch };
vm.createContext(context);
vm.runInContext(readFileSync(new URL("./public.js", import.meta.url), "utf8"), context);
const pub = context.window.LocatifPublic;

const csv = [
  "territoire,territoire_nom,zone,nombre_pieces,epoque_construction,meuble,loyer_reference,loyer_reference_majore,loyer_reference_minore,date_debut,date_fin",
  'lille,"Lille, Hellemmes & Lomme",2,2,avant 1946,false,14.8,17.8,10.4,2026-04-01,2027-03-31',
  'lille,"Lille, Hellemmes & Lomme",2,2,1946-1970,false,13.9,16.7,9.7,2026-04-01,2027-03-31'
].join("\n");
const rows = pub.parseCsv(csv);
assert.equal(rows.length, 2);
assert.equal(rows[0].territoire_nom, "Lille, Hellemmes & Lomme");
assert.equal(rows[0].loyer_reference_majore, "17.8");

const square = {
  type: "Polygon",
  coordinates: [[[0, 0], [2, 0], [2, 2], [0, 2], [0, 0]]]
};
assert.equal(pub.pointInGeometry(1, 1, square), true);
assert.equal(pub.pointInGeometry(3, 3, square), false);

assert.equal(pub.epochFromYear(1900), "avant 1946");
assert.equal(pub.epochFromYear(1960), "1946-1970");
assert.equal(pub.epochFromYear(1980), "1971-1990");
assert.equal(pub.epochFromYear(2001), "après 1990");

const matched = pub.matchRent(rows, { day: "2026-12-27", zone: "2", rooms: 2, furnished: false, year: 1900 });
assert.equal(matched.exact.majore, 17.8);
assert.equal(matched.options.length, 2);

const sales = pub.summarizeSales([
  {
    id_mutation: "a",
    nature_mutation: "Vente",
    type_local: "Appartement",
    surface_reelle_bati: 40,
    valeur_fonciere: 160000,
    date_mutation: "2025-05-01",
    latitude: 50.6313,
    longitude: 3.0528,
    adresse_numero: 12,
    adresse_nom_voie: "RUE DES STATIONS",
    nombre_pieces_principales: 2
  },
  {
    id_mutation: "b",
    nature_mutation: "Vente",
    type_local: "Appartement",
    surface_reelle_bati: 30,
    valeur_fonciere: 90000,
    date_mutation: "2024-02-01",
    latitude: 50.6314,
    longitude: 3.0529,
    adresse_numero: 14,
    adresse_nom_voie: "RUE DES STATIONS",
    nombre_pieces_principales: 1
  },
  {
    id_mutation: "a",
    nature_mutation: "Vente",
    type_local: "Appartement",
    surface_reelle_bati: 40,
    valeur_fonciere: 160000,
    date_mutation: "2025-05-01",
    latitude: 50.6313,
    longitude: 3.0528,
    adresse_numero: 12,
    adresse_nom_voie: "RUE DES STATIONS",
    nombre_pieces_principales: 2
  },
  {
    id_mutation: "a",
    nature_mutation: "Vente",
    type_local: "Dépendance",
    surface_reelle_bati: 0,
    valeur_fonciere: 160000,
    date_mutation: "2025-05-01",
    latitude: 50.6313,
    longitude: 3.0528
  },
  {
    id_mutation: "c",
    nature_mutation: "Vente",
    type_local: "Appartement",
    surface_reelle_bati: 40,
    valeur_fonciere: 400000,
    date_mutation: "2025-01-01",
    latitude: 50.64,
    longitude: 3.07,
    adresse_nom_voie: "LOIN"
  }
], 3.052858, 50.631334, { radius: 250, since: "2023-01-01" });
assert.equal(sales.count, 2);
assert.equal(Math.round(sales.medianM2), 3500);

assert.equal(pub.roomsFromSales([
  { surface: 16, rooms: 1 },
  { surface: 17, rooms: 1 },
  { surface: 18, rooms: 1 },
  { surface: 40, rooms: 2 }
], 16), 1);
assert.equal(pub.roomsFromSales([{ surface: 16, rooms: 1 }], 16), null);

assert.equal(pub.neighborhoodIdForQuartier("Wazemmes"), "wazemmes");
assert.equal(pub.neighborhoodIdForQuartier("Lille-Centre"), "centre");
assert.ok(pub.distanceM(50.631334, 3.052858, 50.631334, 3.052858) < 1);

console.log("public tests ok");

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const context = { window: {} };
vm.createContext(context);
vm.runInContext(readFileSync(new URL("./calc.js", import.meta.url), "utf8"), context);
const calc = context.window.LocatifCalc;

const payment = calc.monthlyPayment(200000, 4.05, 20);
assert.ok(payment > 1200 && payment < 1230, "mensualité hors assurance autour de 1 214 €");

const result = calc.project({
  price: 150000,
  surface: 40,
  rent: 760,
  works: 0,
  furniture: 0,
  downPayment: 11250,
  vacancy: 5,
  condo: 70,
  propertyTax: 900,
  landlordInsurance: 180,
  management: 0,
  years: 20,
  rate: 4.05,
  insurance: 0.34,
  isNew: false
});

assert.equal(Math.round(result.notary), 11250);
assert.equal(Math.round(result.totalCost), 161250);
assert.equal(Math.round(result.loan), 150000);
assert.ok(result.grossYield > 5 && result.grossYield < 6);
assert.equal(Math.round(result.priceM2), 3750);

const blocked = calc.verdict(result, "G");
assert.equal(blocked.id, "fragile");

const balanced = calc.project({
  price: 150000,
  surface: 40,
  rent: 760,
  works: 0,
  furniture: 0,
  downPayment: 41250,
  vacancy: 5,
  condo: 70,
  propertyTax: 900,
  landlordInsurance: 180,
  management: 0,
  years: 20,
  rate: 4.05,
  insurance: 0.34,
  isNew: false
});
assert.ok(balanced.cashflowMonth > result.cashflowMonth);
assert.equal(calc.verdict(balanced, "D").id, "watch");
assert.equal(calc.verdict({ ...balanced, cashflowMonth: 40, grossYield: 5.2, downPayment: 41250, notary: 11250 }, "D").id, "ok");
const overCap = calc.verdict({ ...balanced, rent: 1200, cashflowMonth: 203, grossYield: 8.8, downPayment: 41250, notary: 11250 }, "D", 285);
assert.equal(overCap.id, "watch");
assert.match(overCap.reasons[0], /plafond/);
const overCapAndCash = calc.verdict({ ...balanced, rent: 320, cashflowMonth: -167, grossYield: 5.9, downPayment: 16773, notary: 4574 }, "E", 285);
assert.match(overCapAndCash.reasons[0], /plafond/);

console.log("calc tests ok");

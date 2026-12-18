import { test } from "node:test";
import assert from "node:assert/strict";
import { normalize, totals } from "./store.js";
test("Restore only valid ids and quantities", () => {
  const products = [
    { id: 1, stock: 3 },
    { id: 2, stock: 0 },
  ];
  for (const qty of [null, 0, -1, 1.5, "abc"])
    assert.deepEqual(normalize([{ id: 1, qty }], products), []);
  assert.deepEqual(
    normalize(
      [
        { id: 1, qty: 6, price: 1 },
        { id: 2, qty: 1 },
        { id: 3, qty: 1 },
      ],
      products,
    ),
    [{ id: 1, qty: 3 }],
  );
});
test("Integer rounding, threshold and pickup", () => {
  const calc = (price, promo, pickup) =>
    totals([{ price, qty: 1 }], promo, pickup);
  assert.equal(calc(99999, 50).total, 51989);
  assert.equal(calc(100000, 50).total, 50000);
  assert.equal(calc(49999, 0, true).total, 49999);
  assert.equal(calc(59995, 10).discount, 6000);
  assert.equal(totals([], 0).total, 0);
  assert.deepEqual(
    totals(
      [
        { price: 19990, qty: 2 },
        { price: 9990, qty: 1 },
      ],
      50,
    ),
    { sub: 49970, discount: 24985, ship: 1990, total: 26975 },
  );
});

import { readFileSync } from "node:fs";
import {
  selectProducts,
  matchProduct,
  formatSpec,
  facts,
  categories,
  codes,
} from "./store.js";
import { messages } from "./messages.js";
const products = JSON.parse(
  readFileSync(new URL("../public/catalog.json", import.meta.url)),
);
const ru = Object.fromEntries(
  Object.entries(messages).map(([k, v]) => [k, v[0]]),
);

test("Catalog data, local assets and localization", () => {
  assert.equal(new Set(products.map((p) => p.id)).size, products.length);
  for (const v of Object.values(messages)) {
    assert.equal(v.length, 3);
    assert(v.every((s) => s.length));
  }
  for (const p of products) {
    assert(p.price > 0 && p.stock >= 0 && (!p.old || p.old > p.price));
    assert(ru[p.kind] && ru[p.color] && ru[categories[p.category]]);
    assert(Object.values(facts(p, ru)).every(Boolean));
    assert(
      readFileSync(new URL("../public/" + p.image, import.meta.url)).length > 0,
    );
  }
  assert.equal(formatSpec("40 h", ru), "40 ч");
});
test("Combined queries, stock and price range", () => {
  const list = selectProducts(
    products,
    "ноутбук 16 GB",
    { brand: ["Apple", "HUAWEI", "Dell"], sort: "cheap" },
    ru,
  );
  assert.deepEqual(
    list.map((p) => p.price),
    [389990, 419990, 589990],
  );
  assert(!selectProducts(products, "Tab S8+", { stock: true }, ru).length);
  assert(!selectProducts(products, "", { min: 50000, max: 30000 }, ru).length);
  const offers = selectProducts(products, "", { max: 50000, sale: true }, ru);
  assert(
    offers.length > 0 &&
      offers.every((p) => p.old > p.price && p.price <= 50000),
  );
  assert(matchProduct(products[0], "iphone 256", ru));
});
test("Promos and free shipping after discount", () => {
  const cart = [{ price: 99990, qty: 1 }];
  assert.equal(totals(cart, codes.DAULETKRASH, false).ship, 1990);
  assert.equal(totals(cart, codes.MEIABA10, false).ship, 0);
  assert.equal(totals(cart, codes.DAULETKRASH, true).total, 49995);
});
test("Each item has a consistent, local photo gallery", () => {
  for (const item of products) {
    assert.equal(item.image, item.gallery[0]);
    assert(item.gallery.length >= 2);
    const images = item.gallery.map((path) => {
      assert.match(path, /^assets\/photos\/[0-9]+-[0-9]+\.webp$/);
      const file = readFileSync(new URL("../public/" + path, import.meta.url));
      assert.equal(file.toString("ascii", 8, 12), "WEBP");
      return file.toString("base64");
    });
    assert.equal(new Set(images).size, item.gallery.length);
  }
  for (const name of [
    "Apple iPhone 16 Pro",
    "Samsung Galaxy S25 Ultra",
    "HUAWEI Watch GT 7 Pro",
  ]) {
    assert(products.some((p) => matchProduct(p, name, ru)));
  }
  for (const name of ["watch", "watch-mobile"]) {
    const bytes = readFileSync(
      new URL("../public/assets/" + name + ".mp4", import.meta.url),
    );
    assert.equal(bytes.toString("ascii", 4, 8), "ftyp");
  }
});

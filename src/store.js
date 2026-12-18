export function read(key, fallback, valid) {
  try {
    const value = JSON.parse(
      localStorage.getItem(
        "meiaba." +
          (["cart", "comparison", "likes"].includes(key) ? "v3." : "") +
          key,
      ),
    );
    if (valid(value)) return value;
  } catch {}
  return fallback;
}
export function save(key, value) {
  try {
    localStorage.setItem(
      "meiaba." +
        (["cart", "comparison", "likes"].includes(key) ? "v3." : "") +
        key,
      JSON.stringify(value),
    );
  } catch {}
}
export function normalize(items, products) {
  const result = [];
  if (Array.isArray(items))
    for (const row of items) {
      const p = products.find((x) => x.id === row?.id);
      if (
        p?.stock &&
        Number.isSafeInteger(row.qty) &&
        row.qty > 0 &&
        !result.some((x) => x.id === row.id)
      )
        result.push({ id: p.id, qty: Math.min(p.stock, row.qty) });
    }
  return result;
}
export function totals(lines, promo, pickup) {
  const sub = lines.reduce((s, x) => s + x.price * x.qty, 0);
  const discount = Math.floor((sub * (promo || 0) + 50) / 100);
  const ship = pickup || !sub || sub - discount >= 50000 ? 0 : 1990;
  return { sub, discount, ship, total: sub - discount + ship };
}
export function picture(path) {
  try {
    const url = new URL(path, document.baseURI);
    if (
      ["http:", "https:"].includes(url.protocol) &&
      url.origin === location.origin &&
      url.pathname.startsWith(new URL("assets/", document.baseURI).pathname)
    )
      return url.href;
  } catch {}
}
export const money = (n) => n.toLocaleString("ru-RU") + " ₸";

export const categories = [
  "all",
  "laptop",
  "phone",
  "tablet",
  "audio",
  "extra",
  "home",
];
export const cities = ["almaty", "astana", "shymkent", "karaganda", "aktobe"];
export const arrival = (city) =>
  cities.slice(0, 2).includes(city) ? "tomorrow" : "later";
export const codes = { DAULETKRASH: 50, MEIABA10: 10 };
export const featuredCode = "DAULETKRASH";
export const sorts = {
  popular: (a, b) => b.sales - a.sales,
  recent: (a, b) => b.date.localeCompare(a.date),
  rated: (a, b) => b.rating - a.rating,
  cheap: (a, b) => a.price - b.price,
  expensive: (a, b) => b.price - a.price,
};
export function matchProduct(p, query, t) {
  const norm = (x) => x.toLowerCase().replaceAll("ё", "е").replaceAll("-", "");
  const text = norm(
    [
      p.brand,
      p.name,
      t[categories[p.category]],
      t[p.kind],
      t[p.color],
      ...p.spec,
      "MA" + p.id,
    ].join(" "),
  );
  return norm(query)
    .trim()
    .split(/\s+/)
    .every((word) => text.includes(word));
}
export function selectProducts(products, query, filters, t) {
  const { cat, brand = [], min, max, stock, sale, stars, sort } = filters;
  return products
    .filter(
      (p) =>
        (!cat || p.category === Number(cat)) &&
        (!brand.length || brand.includes(p.brand)) &&
        (!stock || p.stock > 0) &&
        (!sale || p.old > p.price) &&
        (!stars || p.rating >= 4.9) &&
        (!min || p.price >= Number(min)) &&
        (!max || p.price <= Number(max)) &&
        matchProduct(p, query, t),
    )
    .sort(Object.hasOwn(sorts, sort) ? sorts[sort] : sorts.popular);
}
export function formatSpec(s, t) {
  return s.replace(/ h$/, " " + t.hour).replace(/ min$/, " " + t.minute);
}
export function facts(p, t) {
  const info = { kind: t[p.kind], brand: p.brand, color: t[p.color] };
  const fields = {
    smartphone: ["screenType", "memory", "camera"],
    notebook: ["screenType", "ram", "memory"],
    pad: ["screenType", "memory", "connection"],
    phones: ["connection", "ANC", "battery"],
    earbuds: ["protect", "connection", "battery"],
    watch: ["screenType", "GPS", "protect"],
    microwave: ["power", "volume"],
    fryer: ["power", "volume"],
  }[p.kind];
  if (fields)
    fields.forEach((k, i) => {
      info[k] = p.spec[i] === k ? "✓" : formatSpec(p.spec[i], t);
    });
  if (!fields || fields.length < 3)
    info.spec = p.spec.map((s) => formatSpec(s, t)).join(" · ");
  return {
    ...info,
    weight: p.weight + " " + t.grams,
    size: p.size + " " + t.mm,
  };
}

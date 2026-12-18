import { useState } from "react";
import { Link, useSearchParams, useLocation } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  SlidersHorizontal,
  ArrowDownUp,
  ChevronDown,
  Heart,
  SearchX,
  X,
} from "lucide-react";
import { useShop } from "./context";
import { money, categories, sorts, selectProducts } from "./store";
import { Crumbs, Empty, Dialog, Photo } from "./Common";
import { Grid, Shelf } from "./Product";
import { Hero, Offers } from "./Cinema";

export function Home() {
  const { t, products, viewed } = useShop();
  const [tab, set] = useState("hits");
  const tabs = { hits: "", news: "?sort=recent", sale: "?sale=1" };
  const list = selectProducts(
    products,
    "",
    {
      sale: tab === "sale",
      sort: tab === "news" ? "recent" : "popular",
      stock: true,
    },
    t,
  );
  return (
    <>
      <Hero />
      <div className="wrap selections">
        <nav
          id="departments"
          tabIndex={-1}
          aria-label={t.categories}
          className="aisles"
        >
          {[301, 78, 159, 302, 303, 307].map((id) => {
            const p = products.find((x) => x.id === id);
            return (
              p && (
                <Link to={"/catalog?cat=" + p.category} key={id}>
                  <Photo p={p} />
                  <span>{t[categories[p.category]]}</span>
                  <ArrowUpRight size={16} />
                </Link>
              )
            );
          })}
        </nav>
        <Offers />
        <section className="shelf homeShelf">
          <div className="row heading">
            <div className="tabs">
              {Object.keys(tabs).map((k) => (
                <button key={k} aria-pressed={tab === k} onClick={() => set(k)}>
                  {t[k]}
                </button>
              ))}
            </div>
            <Link className="accent" to={"/catalog" + tabs[tab]}>
              {t.all}
              <ArrowRight size={18} />
            </Link>
          </div>
          <Grid list={list.slice(0, 10)} />
        </section>
        <Shelf
          title={t.recentViews}
          list={viewed.map((id) => products.find((p) => p.id === id))}
        />
      </div>
    </>
  );
}
export function Catalog({ only = false }) {
  const { t, products, favorites } = useShop();
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const query = only ? "" : state?.query || "";
  const [drawer, open] = useState(false);
  const base = only
    ? products.filter((p) => favorites.includes(p.id))
    : products;
  const filters = {
    ...Object.fromEntries(params),
    brand: params.getAll("brand"),
  };
  if (!Object.hasOwn(sorts, filters.sort)) delete filters.sort;
  if (!/^[1-6]$/.test(filters.cat)) delete filters.cat;
  for (const bound of ["min", "max"]) {
    if (!/^\d{1,9}$/.test(filters[bound])) delete filters[bound];
  }
  const { cat, brand, min = "", max = "", sort = "popular" } = filters;
  const brands = [
    ...new Set(
      base.filter((p) => !cat || p.category === +cat).map((p) => p.brand),
    ),
  ];
  const list = selectProducts(base, query, filters, t);
  function change(k, v) {
    const next = new URLSearchParams(params);
    next.delete(k);
    if (k === "cat") next.delete("brand");
    if (Array.isArray(v)) v.forEach((b) => next.append(k, b));
    else if (v) next.set(k, v);
    setParams(next, { replace: true, state, preventScrollReset: true });
  }
  function reset() {
    setParams({}, { replace: true, state: null });
  }
  const invalid = min && max && +min > +max;
  const title = only
    ? t.fav
    : query
      ? t.searchTitle + " «" + query + "»"
      : cat
        ? t[categories[cat]]
        : filters.sale
          ? t.offers
          : t.catalog;
  const activeFilters = [
    ...brand.map((b) => ["brand", b]),
    ["min", min && t.from + " " + money(+min)],
    ["max", max && t.to + " " + money(+max)],
    ["stock", filters.stock && t.onlyStock],
    ["sale", filters.sale && t.onlySale],
    ["stars", filters.stars && t.rating + " 4.9+"],
  ].filter(([, label]) => label);
  const controls = (
    <div className="filters">
      <h3>{t.category}</h3>
      <select
        value={cat || ""}
        aria-label={t.category}
        onChange={(e) => change("cat", e.target.value)}
      >
        {categories.map((c, i) => (
          <option key={c} value={i || ""}>
            {t[c]}
          </option>
        ))}
      </select>
      <h3>{t.price}, ₸</h3>
      <div className="range">
        {[
          ["min", min, "from"],
          ["max", max, "to"],
        ].map(([key, v, k]) => (
          <input
            key={key}
            inputMode="numeric"
            placeholder={t[k]}
            aria-label={t[k]}
            value={v}
            onChange={(e) =>
              change(key, e.target.value.replace(/\D/g, "").slice(0, 9))
            }
          />
        ))}
      </div>
      {invalid && <em>{t.range}</em>}
      <h3>{t.brand}</h3>
      {brands.map((b) => (
        <label key={b}>
          <input
            type="checkbox"
            checked={brand.includes(b)}
            onChange={() =>
              change(
                "brand",
                brand.includes(b)
                  ? brand.filter((v) => v !== b)
                  : [...brand, b],
              )
            }
          />
          {b}
        </label>
      ))}
      <hr />
      {[
        ["stock", t.onlyStock],
        ["sale", t.onlySale],
        ["stars", t.rating + " 4.9+"],
      ].map(([k, name]) => (
        <label key={k}>
          <input
            type="checkbox"
            checked={!!filters[k]}
            onChange={(e) => change(k, e.target.checked ? "1" : "")}
          />
          {name}
        </label>
      ))}
      <button className="soft" onClick={reset}>
        {t.reset}
      </button>
      {drawer && (
        <button className="primary" onClick={() => open(false)}>
          {t.show} ({list.length})
        </button>
      )}
    </div>
  );
  return (
    <>
      <Crumbs title={title} />
      <div className="catalogHead row">
        <h1>
          {title} <small>{list.length}</small>
        </h1>
        <div className="sortTools">
          <button className="soft filterBtn" onClick={() => open(true)}>
            <SlidersHorizontal size={17} />
            {t.filter}
          </button>
          <label className="sort">
            <ArrowDownUp size={17} />
            {t[sort]}
            <ChevronDown size={15} />
            <select
              aria-label={t.sort}
              value={sort}
              onChange={(e) => change("sort", e.target.value)}
            >
              {Object.keys(sorts).map((s) => (
                <option key={s} value={s}>
                  {t[s]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      {only && !base.length ? (
        <Empty title={t.favEmpty} desc={t.favHint} icon={Heart} />
      ) : (
        <div className="catalogLayout">
          <aside>{controls}</aside>
          <div>
            {(activeFilters.length > 0 || query || cat) && (
              <div className="activeFilters">
                {activeFilters.map(([key, label]) => (
                  <button
                    key={key + label}
                    onClick={() =>
                      change(
                        key,
                        key === "brand" ? brand.filter((b) => b !== label) : "",
                      )
                    }
                  >
                    {label}
                    <X size={14} />
                  </button>
                ))}
                <button className="reset" onClick={reset}>
                  {t.reset} <X size={15} />
                </button>
              </div>
            )}
            {list.length ? (
              <Grid list={list} />
            ) : (
              <Empty
                title={t.empty}
                desc={t.noMatches}
                icon={SearchX}
                action={
                  <button className="primary" onClick={reset}>
                    {t.reset}
                  </button>
                }
              />
            )}
          </div>
        </div>
      )}
      {drawer && (
        <Dialog title={t.filter} close={() => open(false)}>
          {controls}
        </Dialog>
      )}
    </>
  );
}

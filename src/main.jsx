import { Gifts } from "./Gifts";
import { useState, useEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { Header, Footer } from "./Header";
import { Store, useShop } from "./context";
import { cities, read, save, normalize } from "./store";
import { messages } from "./messages";
import { Home, Catalog } from "./Catalog";
import { Details, Compare } from "./Product";
import { Basket, Checkout, Done } from "./Order";
import { ShieldCheck, Check } from "lucide-react";
import "@fontsource-variable/manrope";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./style.css";
import "./responsive.css";
import "./collection.css";
import "./home.css";
function Privacy() {
  const { t } = useShop();
  const info = {
    screen: screen.width + " × " + screen.height,
    locale: navigator.language,
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    pixel: devicePixelRatio,
  };
  return (
    <section className="privacy panel">
      <ShieldCheck size={40} />
      <h1>{t.privacy}</h1>
      <p>{t.local}</p>
      {Object.entries(info).map(([k, v]) => (
        <p key={k}>
          <strong>{v}</strong> · {t[k]}
        </p>
      ))}
      <Link to="/">{t.back}</Link>
    </section>
  );
}
function App() {
  const [settings, setSettings] = useState(() =>
    read(
      "settings",
      { lang: 0, dark: false, light: 100 },
      (x) =>
        [0, 1, 2].includes(x?.lang) &&
        typeof x.dark === "boolean" &&
        Number.isInteger(x.light) &&
        x.light >= 70 &&
        x.light <= 100,
    ),
  );
  const { lang, dark, light } = settings;
  const t = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(messages).map(([k, v]) => [k, v[lang]]),
      ),
    [lang],
  );
  const [products, setProducts] = useState([]),
    [status, setStatus] = useState("loading"),
    [attempt, retry] = useState(0);
  const [cart, setCart] = useState([]),
    [favorites, setFavorites] = useState([]),
    [promo, setPromo] = useState(false),
    [city, setCity] = useState(() =>
      read("city", "almaty", (key) => cities.includes(key)),
    ),
    [comparison, setComparison] = useState([]),
    [viewed, setViewed] = useState([]),
    [notice, notify] = useState(null);
  useEffect(() => {
    save("city", city);
  }, [city]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => notify(null), 2600);
    return () => clearTimeout(timer);
  }, [notice]);
  const [receipt, setReceipt] = useState(null);
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    save("settings", settings);
    document.documentElement.lang = ["ru", "kk", "en"][lang];
    document.body.className = dark ? "dark" : "";
    document.documentElement.style.setProperty("--light", light / 100);
  }, [settings]);
  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    async function load() {
      try {
        const res = await fetch(import.meta.env.BASE_URL + "catalog.json", {
          signal: controller.signal,
        });
        if (!res.ok) throw Error();
        const data = await res.json();
        if (
          !Array.isArray(data) ||
          !data.every(
            (p) =>
              Number.isSafeInteger(p.id) &&
              Number.isSafeInteger(p.price) &&
              p.price > 0 &&
              p.price <= 1e9 &&
              Number.isInteger(p.stock) &&
              p.stock >= 0 &&
              p.stock <= 1000 &&
              typeof p.date === "string" &&
              typeof p.name === "string" &&
              Number.isInteger(p.category) &&
              p.category >= 1 &&
              p.category <= 6 &&
              typeof p.rating === "number" &&
              Number.isSafeInteger(p.old) &&
              typeof p.image === "string" &&
              Array.isArray(p.gallery) &&
              p.gallery.length >= 2 &&
              p.image === p.gallery[0] &&
              p.gallery.every(
                (path) =>
                  typeof path === "string" &&
                  /^assets\/photos\/[0-9]+-[0-9]+\.webp$/.test(path),
              ) &&
              typeof p.size === "string" &&
              typeof p.color === "string" &&
              Object.hasOwn(messages, p.color) &&
              typeof p.kind === "string" &&
              Object.hasOwn(messages, p.kind) &&
              Number.isSafeInteger(p.weight) &&
              Number.isSafeInteger(p.sales) &&
              typeof p.brand === "string" &&
              Array.isArray(p.spec) &&
              p.spec.length === 3 &&
              p.spec.every((s) => typeof s === "string"),
          ) ||
          new Set(data.map((p) => p.id)).size !== data.length
        )
          throw Error();
        if (controller.signal.aborted) return;
        setProducts(data);
        setCart(normalize(read("cart", [], Array.isArray), data));
        const validIds = (key) =>
          [...new Set(read(key, [], Array.isArray))].filter((id) =>
            data.some((p) => p.id === id),
          );
        setFavorites(validIds("likes"));
        setComparison(validIds("comparison").slice(0, 4));
        setStatus(data.length ? "" : "empty");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }
    load();
    return () => controller.abort();
  }, [attempt]);
  useEffect(() => {
    if (!status) {
      save("cart", cart);
      save("comparison", comparison);
      save("likes", favorites);
      if (!cart.length) setPromo(false);
    }
  }, [cart, favorites, comparison, status]);
  const value = useMemo(() => {
    const lines = cart.map((row) => ({
      ...products.find((p) => p.id === row.id),
      qty: row.qty,
    }));
    function adjust(id, delta) {
      if (delta > 0 && !lines.some((p) => p.id === id))
        notify({ text: "added", link: "/cart" });
      setCart((old) => {
        const qty = (old.find((x) => x.id === id)?.qty || 0) + delta;
        return normalize(
          old.some((x) => x.id === id)
            ? old.map((x) => (x.id === id ? { id, qty } : x))
            : [...old, { id, qty }],
          products,
        );
      });
    }
    return {
      t,
      products,
      lines,
      adjust,
      clear: () => setCart([]),
      receipt,
      setReceipt,
      city,
      setCity,
      notify,
      comparison,
      viewed,
      remember: (id) =>
        setViewed((old) => [id, ...old.filter((v) => v !== id)].slice(0, 5)),
      compare: (id) => {
        if (comparison.includes(id))
          setComparison((old) => old.filter((x) => x !== id));
        else if (comparison.length >= 4)
          notify({ text: "limit", link: "/compare" });
        else {
          setComparison((old) => [...old, id]);
          notify({ text: "compared", link: "/compare" });
        }
      },
      clearComparison: () => setComparison([]),
      favorites,
      like: (id) => {
        if (!favorites.includes(id))
          notify({ text: "saved", link: "/favorites" });

        setFavorites((old) =>
          old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
        );
      },
      promo,
      setPromo,
    };
  }, [products, cart, favorites, promo, t, city, comparison, viewed, receipt]);
  const home = pathname === "/" && !status;
  return (
    <Store.Provider value={value}>
      <Header {...{ settings, setSettings, home }} />
      <main className={home ? "storefront" : "wrap"}>
        {status ? (
          <section className="panel">
            {t[status]}{" "}
            {status === "error" && (
              <button onClick={() => retry(attempt + 1)}>{t.retry}</button>
            )}
          </section>
        ) : (
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/favorites" element={<Catalog only />} />
            <Route path="/gifts" element={<Gifts />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/item/:id" element={<Details />} />
            <Route path="/cart" element={<Basket />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/done" element={<Done />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="*" element={<Link to="/">{t.back}</Link>} />
          </Routes>
        )}
      </main>
      <Footer />
      {notice && (
        <div className="toast" role="status">
          <Check size={17} />
          {notice.link ? (
            <Link to={notice.link} onClick={() => notify(null)}>
              {t[notice.text]} →
            </Link>
          ) : (
            t[notice.text]
          )}
        </div>
      )}
    </Store.Provider>
  );
}
createRoot(document.getElementById("root")).render(
  <HashRouter>
    <App />
  </HashRouter>,
);

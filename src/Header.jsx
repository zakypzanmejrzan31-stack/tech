import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  Sun,
  Moon,
  Heart,
  ShoppingBag,
  Search,
  ChevronDown,
  MapPin,
  ChartNoAxesColumn,
  LayoutGrid,
  Check,
  House,
  X,
  ArrowRight,
  ShieldCheck,
  Globe2,
  Gift,
  BadgePercent,
} from "lucide-react";
import { useShop } from "./context";
import { Logo, Dialog, Photo, Conditions } from "./Common";
import { matchProduct, money, cities, categories } from "./store";
import { PromoCode } from "./Cinema";
import { languages } from "./messages";

function SearchBar() {
  const { t, products } = useShop();
  const location = useLocation();
  const navigate = useNavigate();
  const [q, input] = useState(""),
    [open, toggle] = useState(false),
    [active, focus] = useState(-1);
  const field = useRef();
  const results = products.filter((p) => matchProduct(p, q, t));
  const top = results.slice(0, 5);
  useEffect(() => {
    input(location.pathname === "/catalog" ? location.state?.query || "" : "");
    toggle(false);
    focus(-1);
    field.current.blur();
  }, [location.key]);
  function submit(e) {
    e.preventDefault();
    if (active >= 0 && top[active]) navigate("/item/" + top[active].id);
    else navigate("/catalog", { state: { query: q.trim() } });
    window.scrollTo(0, 0);
  }
  function key(e) {
    if (e.key === "Escape") {
      toggle(false);
      field.current.blur();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      toggle(true);
      focus(
        Math.max(
          -1,
          Math.min(top.length - 1, active + (e.key === "ArrowDown" ? 1 : -1)),
        ),
      );
    }
  }
  return (
    <form
      role="search"
      className="search"
      onSubmit={submit}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          toggle(false);
          focus(-1);
        }
      }}
    >
      <Search size={21} />
      <input
        ref={field}
        aria-label={t.search}
        autoComplete="off"
        maxLength={90}
        placeholder={t.search}
        value={q}
        onFocus={() => toggle(true)}
        onKeyDown={key}
        onChange={(e) => {
          input(e.target.value);
          toggle(true);
          focus(-1);
        }}
      />
      {q && (
        <button
          type="button"
          aria-label={t.reset}
          onClick={() => {
            input("");
            focus(-1);
            field.current.focus();
          }}
        >
          <X size={17} />
        </button>
      )}
      <button className="find" title={t.find}>
        <ArrowRight size={19} />
      </button>
      {open && (
        <section className="suggest">
          <b>{q.trim() ? t.searchTitle : t.popularTitle}</b>
          {top.map((p, i) => (
            <Link
              key={p.id}
              className={active === i ? "active" : ""}
              to={"/item/" + p.id}
            >
              <Photo p={p} />
              <span>
                {p.brand} {p.name}
              </span>
              <strong>{money(p.price)}</strong>
            </Link>
          ))}
          {top.length ? (
            <button className="accent">
              {t.allResults} ({results.length}) <ArrowRight size={16} />
            </button>
          ) : (
            <p>{t.empty}</p>
          )}
        </section>
      )}
    </form>
  );
}
function Actions() {
  const { t, lines, favorites, comparison } = useShop();
  return (
    <nav className="actions">
      {[
        [House, "main", "/", 0],
        [LayoutGrid, "catalog", "/catalog", 0],
        [ChartNoAxesColumn, "compare", "/compare", comparison.length],
        [Heart, "fav", "/favorites", favorites.length],
        [ShoppingBag, "cart", "/cart", lines.reduce((s, p) => s + p.qty, 0)],
      ].map(([Icon, key, url, n]) => (
        <NavLink
          key={key}
          className={({ isActive }) => key + (isActive ? " active" : "")}
          to={url}
          title={t[key]}
        >
          <span>
            <Icon size={24} />
            {n > 0 && <b>{n}</b>}
          </span>
          {t[key]}
        </NavLink>
      ))}
    </nav>
  );
}
export function Header({ settings, setSettings, home }) {
  const { t, city, setCity } = useShop();
  const [modal, open] = useState("");
  const change = (patch) => setSettings((old) => ({ ...old, ...patch }));
  const close = () => open("");
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!home) return;
    const update = () =>
      setScrolled(window.innerWidth > 840 && window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
  }, [home]);
  const { key } = useLocation();
  useEffect(close, [key]);
  return (
    <>
      <header
        className={
          home ? "coverHeader" + (scrolled ? " scrolled" : "") : undefined
        }
      >
        <div className="top">
          <div className="wrap">
            <button className="city" onClick={() => open("cityTitle")}>
              <MapPin size={15} />
              {t[city]}
              <ChevronDown size={13} />
            </button>
            <button className="info" onClick={() => open("delivery")}>
              {t.delivery}
            </button>
            <button className="info" onClick={() => open("guarantee")}>
              {t.guarantee}
            </button>
            <Link className="promoLink" to="/catalog?sale=1">
              <BadgePercent size={16} />
              {t.offers}
            </Link>
            <Link className="giftLink" aria-label={t.gifts} to="/gifts">
              <Gift size={15} />
              <span>{t.giftPick}</span>
              <b>{t.gifts}</b>
            </Link>
            <div className="spacer" />
            <PromoCode />
            <div className="spacer" />
            <label className="lang">
              <Globe2 size={16} />
              {languages[settings.lang]}
              <ChevronDown size={13} />
              <select
                aria-label="RU KZ EN"
                value={settings.lang}
                onChange={(e) => change({ lang: +e.target.value })}
              >
                {languages.map((x, i) => (
                  <option key={x} value={i}>
                    {x}
                  </option>
                ))}
              </select>
            </label>
            <button title={t.display} onClick={() => open("display")}>
              {settings.dark ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>
        </div>
        <div className="wrap mainbar">
          <Logo />
          <Link className="primary catalogBtn" to="/catalog">
            <LayoutGrid size={20} />
            {t.catalog}
          </Link>
          <SearchBar />
          <Actions />
        </div>
      </header>
      {modal && (
        <Dialog title={t[modal]} close={close}>
          {modal === "cityTitle" ? (
            <div className="cities">
              {cities.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setCity(c);
                    close();
                  }}
                >
                  {t[c]}
                  {c === city && <Check size={17} />}
                </button>
              ))}
            </div>
          ) : modal === "display" ? (
            <div className="settings">
              <label className="row">
                {t.theme}
                <input
                  type="checkbox"
                  checked={settings.dark}
                  onChange={() => change({ dark: !settings.dark })}
                />
              </label>
              <label>
                {t.light} · {settings.light}%
                <input
                  type="range"
                  min="70"
                  max="100"
                  value={settings.light}
                  onChange={(e) => change({ light: +e.target.value })}
                />
              </label>
            </div>
          ) : (
            <Conditions guarantee={modal === "guarantee"} />
          )}
        </Dialog>
      )}
    </>
  );
}
export function Footer() {
  const { t } = useShop();
  const [modal, open] = useState("");
  return (
    <footer>
      <div className="wrap">
        <div>
          <Logo />
          <p>© 2026 MeiAba Tech</p>
        </div>
        <div>
          <h3>{t.catalog}</h3>
          {categories.slice(1, 4).map((c, i) => (
            <Link key={c} to={"/catalog?cat=" + (i + 1)}>
              {t[c]}
            </Link>
          ))}
        </div>
        <div>
          <h3>{t.about}</h3>
          <button onClick={() => open("delivery")}>{t.delivery}</button>
          <button onClick={() => open("guarantee")}>{t.guarantee}</button>
          <Link to="/privacy">
            <ShieldCheck size={16} />
            {t.privacy}
          </Link>
        </div>
      </div>
      {modal && (
        <Dialog title={t[modal]} close={() => open("")}>
          <Conditions guarantee={modal === "guarantee"} />
        </Dialog>
      )}
    </footer>
  );
}

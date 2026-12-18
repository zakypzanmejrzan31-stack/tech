import { Gallery } from "./Gallery";
import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Heart,
  ChartNoAxesColumn,
  Eye,
  Star,
  ChevronRight,
  Truck,
  Store,
  ShieldCheck,
  ArrowRight,
  X,
  Plus,
} from "lucide-react";
import { money, facts, formatSpec, categories, arrival } from "./store";
import { useShop } from "./context";
import { Price, Photo, Add, Crumbs, Empty, Dialog } from "./Common";

export function Like({ p }) {
  const { t, favorites, like } = useShop();
  return (
    <button
      className="icon like"
      title={t.fav}
      aria-pressed={favorites.includes(p.id)}
      onClick={() => like(p.id)}
    >
      <Heart size={20} />
    </button>
  );
}
function Tools({ p }) {
  const { t, comparison, compare } = useShop();
  return (
    <div className="tools">
      <button
        className="icon"
        title={t.compare}
        aria-pressed={comparison.includes(p.id)}
        onClick={() => compare(p.id)}
      >
        <ChartNoAxesColumn size={20} />
      </button>
      <Like p={p} />
    </div>
  );
}
function Stock({ p }) {
  const { t } = useShop();
  return (
    <span className={p.stock ? "stock available" : "stock"}>
      {p.stock ? t.stock : t.out}
    </span>
  );
}
function Rating({ p }) {
  return (
    <span className="rating">
      <Star size={15} fill="currentColor" />
      {p.rating.toFixed(1)}
    </span>
  );
}
function Card({ p }) {
  const [photo, setPhoto] = useState(0);

  const { t } = useShop();
  const [quick, open] = useState(false);
  const url = "/item/" + p.id;
  return (
    <article>
      <div className="cardtop">
        <div className="tags">
          {!!p.old && <b>−{Math.round((1 - p.price / p.old) * 100)}%</b>}
          {p.sales > 340 ? (
            <span className="hot">{t.hit}</span>
          ) : (
            p.date >= "2026-12-06" && <span>{t.new}</span>
          )}
        </div>
        <Tools p={p} />
      </div>
      <div className="productArt">
        <Link
          to={url}
          onMouseLeave={() => setPhoto(0)}
          onMouseMove={(e) => {
            if (!window.matchMedia("(hover:hover)").matches) return;
            const r = e.currentTarget.getBoundingClientRect();
            setPhoto(
              Math.min(
                p.gallery.length - 1,
                Math.max(
                  0,
                  Math.floor(
                    ((e.clientX - r.left) / r.width) * p.gallery.length,
                  ),
                ),
              ),
            );
          }}
        >
          <Photo p={p} index={photo} />
        </Link>
        <button className="quick" onClick={() => open(true)}>
          <Eye size={16} />
          {t.quick}
        </button>
      </div>
      <div className="frames" aria-hidden="true">
        {p.gallery.map((file, i) => (
          <i key={file} className={photo === i ? "marked" : ""} />
        ))}
      </div>
      <div className="cardtext">
        <div className="meta">
          <Rating p={p} />
          <Stock p={p} />
        </div>
        <Link className="name" to={url}>
          {p.brand} {p.name}
        </Link>
        <p>{p.spec.map((s) => formatSpec(s, t)).join(" · ")}</p>
        <Price p={p} />
        <Add p={p} />
      </div>
      {quick && (
        <Dialog wide title={t.quick} close={() => open(false)}>
          <ProductInfo p={p} compact />
        </Dialog>
      )}
    </article>
  );
}
export function Grid({ list }) {
  return (
    <div className="grid">
      {list.map((p) => (
        <Card key={p.id} p={p} />
      ))}
    </div>
  );
}
export function Shelf({ title, list, to }) {
  const { t } = useShop();
  if (!list.length) return null;
  return (
    <section className="shelf">
      <div className="row heading">
        <h2>{title}</h2>
        {to && (
          <Link className="accent" to={to}>
            {t.all}
            <ArrowRight size={18} />
          </Link>
        )}
      </div>
      <Grid list={list} />
    </section>
  );
}
function ProductInfo({ p, compact }) {
  const { t, city, remember } = useShop();

  useEffect(() => {
    remember(p.id);
  }, [p.id]);
  return (
    <section className={"detail" + (compact ? " compact" : "")}>
      <Gallery p={p} />
      <div className="description">
        <div className="row">
          <span className="muted">
            {t[p.kind]} · MA-{p.id}
          </span>
          <Tools p={p} />
        </div>
        <h1>
          {p.brand} {p.name}
        </h1>
        <div className="meta">
          <Rating p={p} />
          <Stock p={p} />
          {p.stock > 0 && <small>× {p.stock}</small>}
        </div>
        <div className="tone">
          {t.color} · {t[p.color]}
        </div>
        <div className="summarySpec">
          {p.spec.map((x) => (
            <span key={x}>{formatSpec(x, t)}</span>
          ))}
        </div>
        <Price p={p} />
        {p.old > 0 && (
          <div className="saving">
            {t.saveAmount} {money(p.old - p.price)}
          </div>
        )}
        <Add p={p} />
        {compact ? (
          <Link className="accent" to={"/item/" + p.id}>
            {t.more}
            <ArrowRight size={17} />
          </Link>
        ) : (
          <div className="shipping">
            <b>
              <Truck />
              {t[city]} · {t[arrival(city)]}
            </b>
            <p>{t.free}</p>
            <b>
              <Store />
              {t.pickup} · {t.today}
            </b>
            <p>{t.location}, 10:00–21:00</p>
            <b>
              <ShieldCheck />
              {t.warranty}
            </b>
          </div>
        )}
      </div>
    </section>
  );
}
export function Details() {
  const { id } = useParams();
  const { t, products } = useShop();
  const p = products.find((x) => x.id === +id);
  if (!p) return <Empty title={t.empty} />;
  const category = "/catalog?cat=" + p.category;
  const related = products
    .filter((x) => x.category === p.category && x.id !== p.id)
    .sort((a, b) => Number(b.kind === p.kind) - Number(a.kind === p.kind))
    .slice(0, 5);
  return (
    <>
      <Crumbs title={p.brand + " " + p.name}>
        <Link to={category}>{t[categories[p.category]]}</Link>
        <ChevronRight size={14} />
      </Crumbs>
      <ProductInfo key={p.id} p={p} />
      <div className="specs">
        <h2>{t.spec}</h2>
        <dl>
          {Object.entries(facts(p, t)).map(([k, v]) => (
            <div key={k}>
              <dt>{t[k] || k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Shelf title={t.related} list={related} to={category} />
    </>
  );
}
export function Compare() {
  const { t, products, comparison, compare, clearComparison } = useShop();
  const [different, toggle] = useState(false);
  const list = comparison.map((id) => products.find((x) => x.id === id));
  const rows = list.map((p) => ({
    price: money(p.price),
    rating: p.rating.toFixed(1),
    stock: p.stock || t.out,
    ...facts(p, t),
  }));
  const keys = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  return (
    <>
      <Crumbs title={t.compare} />
      <div className="row heading">
        <h1>{t.comparison}</h1>
        {!!list.length && (
          <button className="text" onClick={clearComparison}>
            {t.clearAll}
          </button>
        )}
      </div>
      {!list.length ? (
        <Empty
          title={t.choose}
          desc={t.comparisonHint}
          icon={ChartNoAxesColumn}
        />
      ) : (
        <>
          <div className="row compareTools">
            {list.length > 1 ? (
              <label>
                <input
                  type="checkbox"
                  checked={different}
                  onChange={() => toggle(!different)}
                />
                {t.diff}
              </label>
            ) : (
              <span>{t.comparisonHint}</span>
            )}
            {list.length < 4 && (
              <Link className="accent" to="/catalog">
                <Plus size={18} />
                {t.choose}
              </Link>
            )}
          </div>
          <div className="compareScroll">
            <table>
              <thead>
                <tr>
                  <th>{t.model}</th>
                  {list.map((p) => (
                    <th key={p.id}>
                      <button
                        title={t.remove}
                        className="icon"
                        onClick={() => compare(p.id)}
                      >
                        <X size={19} />
                      </button>
                      <Link to={"/item/" + p.id}>
                        <Photo p={p} />
                        {p.brand} {p.name}
                      </Link>
                      <Add p={p} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {keys
                  .filter(
                    (k) =>
                      !different ||
                      list.length === 1 ||
                      new Set(rows.map((r) => r[k])).size > 1,
                  )
                  .map((k) => (
                    <tr key={k}>
                      <th>{t[k] || k}</th>
                      {rows.map((r, i) => (
                        <td key={list[i].id}>{r[k] ?? "—"}</td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

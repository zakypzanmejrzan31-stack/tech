import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  X,
  ChevronRight,
  PackageOpen,
  Minus,
  Plus,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Store,
} from "lucide-react";
import { useShop } from "./context";
import { money, picture, arrival } from "./store";

export function Logo() {
  return (
    <Link className="logo" to="/">
      <img src="./m.svg" width="38" alt="" />
      <span>
        MeiAba <b>Tech</b>
      </span>
    </Link>
  );
}
export function Photo({ p, index = 0 }) {
  const src = picture(p.gallery?.[index] || p.image);
  const [broken, setBroken] = useState(null);
  if (!src || broken === src) return <PackageOpen aria-label={p.name} />;

  return (
    <span className="photo" data-frame={p.id + "-" + index}>
      <img
        alt={p.brand + " " + p.name}
        src={src}
        onError={() => setBroken(src)}
        loading="lazy"
      />
    </span>
  );
}
export function Dialog({ close, title, children, wide = false }) {
  const ref = useRef();
  const { t } = useShop();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className={wide ? "wide" : ""}
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <div className="row">
          <h2>{title}</h2>
          <button className="icon soft" aria-label={t.close} onClick={close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
export function Crumbs({ title, children }) {
  const { t } = useShop();
  return (
    <nav className="crumbs">
      <Link to="/">{t.main}</Link>
      <ChevronRight size={14} />
      {children}
      <span>{title}</span>
    </nav>
  );
}
export function Empty({ title, desc, action, icon: Icon = PackageOpen }) {
  const { t } = useShop();
  return (
    <section className="empty">
      <Icon size={46} />
      <h2>{title}</h2>
      {desc && <p>{desc}</p>}
      {action || (
        <Link to="/catalog" className="primary">
          {t.back}
        </Link>
      )}
    </section>
  );
}
export function Price({ p }) {
  return (
    <div className="price">
      {money(p.price)}
      {p.old > 0 && <del>{money(p.old)}</del>}
    </div>
  );
}
export function Quantity({ p, qty }) {
  const { adjust, t } = useShop();
  return (
    <div className="qty">
      <button
        title={qty === 1 ? t.remove : "−"}
        onClick={() => adjust(p.id, -1)}
      >
        <Minus size={16} />
      </button>
      <b>{qty}</b>
      <button
        disabled={p.stock <= qty}
        title="+"
        onClick={() => adjust(p.id, 1)}
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
export function Add({ p }) {
  const { lines, t, adjust } = useShop();
  const qty = lines.find((x) => x.id === p.id)?.qty;
  return qty ? (
    <div className="added">
      <Quantity p={p} qty={qty} />
      <Link className="icon" to="/cart" title={t.cart}>
        <ShoppingBag size={20} />
      </Link>
    </div>
  ) : (
    <button
      className="primary add"
      disabled={!p.stock}
      onClick={() => adjust(p.id, 1)}
    >
      <ShoppingBag size={18} />
      {p.stock ? t.add : t.out}
    </button>
  );
}
export function Conditions({ guarantee = false }) {
  const { t, city } = useShop();
  return (
    <div className="conditions">
      {guarantee ? (
        <>
          <h3>
            <ShieldCheck />
            {t.warranty}
          </h3>
          <p>{t.service}</p>
          <p>{t.terms}</p>
        </>
      ) : (
        <>
          <h3>
            <Truck />
            {t.courier} · {t[city]}
          </h3>
          <p>
            {t[arrival(city)]} · {money(1990)}. {t.free}.
          </p>
          <h3>
            <Store />
            {t.pickup}
          </h3>
          <p>
            {t.today} · {t.location} · 10:00–21:00
            <br />
            {t.pickupInfo}
          </p>
          <h3>{t.pay}</h3>
          <p>
            {t.card} / {t.cash}
          </p>
        </>
      )}
      <p className="notice">{t.demo}</p>
    </div>
  );
}

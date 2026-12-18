import { useState, startTransition } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import {
  ShoppingCart,
  Trash2,
  CheckCircle,
  Truck,
  ArrowRight,
  Printer,
  Store,
  Wallet,
  CreditCard,
  X,
  TicketCheck,
  ChevronRight,
} from "lucide-react";
import { arrival, codes, money, totals, cities } from "./store";
import { useShop } from "./context";
import { Like, Shelf } from "./Product";
import { Crumbs, Empty, Dialog, Quantity, Photo } from "./Common";

function Breakdown({ sums }) {
  const { t } = useShop();
  return (
    <div>
      {Object.entries(sums).map(([k, v]) => (
        <div key={k} className={"row amount " + k}>
          <span>{t[k]}</span>
          <b>
            {k === "discount" && v ? "−" : ""}
            {money(v)}
          </b>
        </div>
      ))}
    </div>
  );
}
function Promo() {
  const { promo, setPromo, t } = useShop();
  const [code, input] = useState(""),
    [error, fail] = useState(false);
  const current = Object.keys(codes).find((k) => codes[k] === promo);
  function apply(e) {
    e.preventDefault();
    const key = code.trim().toUpperCase();
    if (!Object.hasOwn(codes, key)) return fail(true);
    setPromo(codes[key]);
    input("");
    fail(false);
  }
  return (
    <div className="promo">
      {current ? (
        <button
          className="couponApplied"
          title={t.remove}
          onClick={() => setPromo(false)}
        >
          <TicketCheck size={19} />
          {current} −{promo}% <X size={16} />
        </button>
      ) : (
        <form onSubmit={apply}>
          <input
            value={code}
            placeholder={t.code}
            aria-label={t.code}
            onChange={(e) => {
              input(e.target.value);
              fail(false);
            }}
          />
          <button className="soft">{t.apply}</button>
        </form>
      )}
      {error && <em role="alert">{t.bad}</em>}
      {!promo && (
        <button
          className="usePromo"
          onClick={() => {
            setPromo(50);
            fail(false);
            input("");
          }}
        >
          <TicketCheck size={17} /> {t.suggestion} −50%
        </button>
      )}
      <small>{t.note}</small>
    </div>
  );
}
function Items({ lines }) {
  return (
    <div className="items">
      {lines.map((p) => (
        <div className="row" key={p.id}>
          <Photo p={p} />
          <span>
            {p.brand} {p.name} × {p.qty}
          </span>
          <b>{money(p.price * p.qty)}</b>
        </div>
      ))}
    </div>
  );
}
function Summary({ checkout = false, pickup = false }) {
  const { t, lines, promo } = useShop();
  const sums = totals(lines, promo, pickup);
  const net = sums.sub - sums.discount;
  return (
    <aside className="panel bill">
      <h2>{t.yourOrder}</h2>
      {checkout ? <Items lines={lines} /> : <Promo />}
      <Breakdown sums={sums} />
      {!pickup && (
        <div className="progress">
          <label>
            <Truck size={18} />
            {sums.ship ? t.remaining + " " + money(50000 - net) : t.freeNow}
          </label>
          <progress value={Math.min(50000, net)} max="50000" />
        </div>
      )}
      {checkout ? (
        <button className="primary" type="submit">
          {t.confirm}
          <ArrowRight size={18} />
        </button>
      ) : (
        <Link className="primary" to="/checkout">
          {t.buy}
          <ArrowRight size={18} />
        </Link>
      )}
    </aside>
  );
}
export function Basket() {
  const { t, lines, products, adjust, clear } = useShop();
  const [confirm, ask] = useState(false);
  return (
    <>
      <Crumbs title={t.cart} />
      {!lines.length ? (
        <Empty title={t.cartEmpty} icon={ShoppingCart} />
      ) : (
        <>
          <div className="row heading">
            <h1>
              {t.cart} <small>{lines.reduce((s, p) => s + p.qty, 0)}</small>
            </h1>
            <button className="text" onClick={() => ask(true)}>
              <Trash2 size={16} />
              {t.clear}
            </button>
          </div>
          <div className="split">
            <section className="panel basket">
              {lines.map((p) => (
                <div className="line" key={p.id}>
                  <Link to={"/item/" + p.id}>
                    <Photo p={p} />
                  </Link>
                  <div>
                    <Link className="name" to={"/item/" + p.id}>
                      {p.brand} {p.name}
                    </Link>
                    <p>
                      {t[p.color]} · {money(p.price)} × {p.qty}
                    </p>
                    <div className="tools">
                      <Like p={p} />
                      <button
                        className="icon"
                        title={t.remove}
                        onClick={() => adjust(p.id, -p.qty)}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                  <Quantity p={p} qty={p.qty} />
                  <strong>{money(p.price * p.qty)}</strong>
                </div>
              ))}
            </section>
            <Summary />
          </div>
        </>
      )}
      {confirm && (
        <Dialog title={t.clearAsk} close={() => ask(false)}>
          <div className="row">
            <button className="soft" onClick={() => ask(false)}>
              {t.cancel}
            </button>
            <button
              className="primary"
              onClick={() => {
                ask(false);
                clear();
              }}
            >
              {t.clearAll}
            </button>
          </div>
        </Dialog>
      )}
      <Shelf
        title={t.recommend}
        to="/catalog"
        list={products
          .filter(
            (p) =>
              p.stock && !lines.some((x) => x.id === p.id) && p.price < 80000,
          )
          .slice(0, 5)}
      />
    </>
  );
}
const fields = {
  ship: [
    ["courier", Truck],
    ["pickup", Store],
  ],
  pay: [
    ["cash", Wallet],
    ["card", CreditCard],
  ],
};
export function Checkout() {
  const { t, lines, clear, city, setReceipt, promo } = useShop();
  const navigate = useNavigate();
  const [data, update] = useState({
      name: "",
      tel: "",
      city: t[city],
      ship: "",
      address: "",
      pay: "",
    }),
    [attempt, validate] = useState(false);
  if (!lines.length) return <Navigate to="/cart" replace />;
  const pickup = data.ship === "pickup";
  const cityKey = cities.find(
    (c) => t[c].toLowerCase() === data.city.trim().toLowerCase(),
  );
  const validText = (s) =>
    /^[\p{L} .’'-]{2,60}$/u.test(s.trim()) &&
    s.replace(/[^\p{L}]/gu, "").length >= 2;
  const errors = {
    name: !validText(data.name) && t.letters,
    city: !validText(data.city) && t.letters,
    tel: !/^\+?\d{10,11}$/.test(data.tel.replace(/[ ()-]/g, "")) && t.number,
    address:
      !pickup &&
      (!/\d/.test(data.address) ||
        !/[\p{L}]/u.test(data.address) ||
        data.address.trim().length < 4) &&
      t.street,
    ship: !data.ship && t.required,
    pay: !data.pay && t.required,
  };
  function submit(e) {
    e.preventDefault();
    validate(true);
    if (Object.values(errors).some(Boolean)) {
      requestAnimationFrame(() =>
        e.target.querySelector("[aria-invalid=true]")?.focus(),
      );
      return;
    }
    const id = "MA-" + Date.now().toString(36).toUpperCase();
    startTransition(() => {
      setReceipt({
        id,
        lines,
        sums: totals(lines, promo, pickup),
        ship: data.ship,
        pay: data.pay,
      });
      navigate("/done", { replace: true });
      clear();
    });
  }
  const props = (k) => ({
    name: k,
    value: data[k],
    onChange: (e) => update({ ...data, [k]: e.target.value }),
    "aria-invalid": !!(attempt && errors[k]),
  });
  const error = (k) =>
    attempt && errors[k] && <em role="alert">{errors[k]}</em>;
  const field = (k) => (
    <label className="field">
      {t[k]}
      <input
        {...props(k)}
        type={k === "tel" ? "tel" : "text"}
        autoComplete="off"
        maxLength={100}
        placeholder={k === "tel" ? "+7 (___) ___-__-__" : t[k]}
      />
      {error(k)}
    </label>
  );
  function options(k) {
    return (
      <>
        <div className="choices">
          {fields[k].map(([key, Icon]) => (
            <label key={key}>
              <input
                type="radio"
                {...props(k)}
                checked={data[k] === key}
                value={key}
              />
              <Icon size={20} />
              {t[key]}
            </label>
          ))}
        </div>
        {error(k)}
      </>
    );
  }
  return (
    <>
      <Crumbs title={t.checkout}>
        <Link to="/cart">{t.cart}</Link>
        <ChevronRight size={14} />
      </Crumbs>
      <h1>{t.checkout}</h1>
      <form className="split checkout" onSubmit={submit} noValidate>
        <div className="panel">
          <p className="notice">{t.demo}</p>
          <h2>1. {t.contact}</h2>
          <div className="fields">
            {field("name")}
            {field("tel")}
          </div>
          <h2>2. {t.ship}</h2>
          {options("ship")}
          {field("city")}
          {pickup ? (
            <p>
              {t.today} · {t.location} · 10:00–21:00
            </p>
          ) : (
            <>
              {field("address")}
              <p>
                {t[arrival(cityKey)]} · {t.free}
              </p>
            </>
          )}
          <h2>3. {t.pay}</h2>
          {options("pay")}
        </div>
        <Summary checkout pickup={pickup} />
      </form>
    </>
  );
}
export function Done() {
  const { t, receipt } = useShop();
  if (!receipt) return <Navigate to="/" replace />;
  const { id, lines, sums, ship, pay } = receipt;
  return (
    <section className="panel receipt">
      <CheckCircle size={46} />
      <h1>{t.done}</h1>
      <b>MeiAba Tech · № {id}</b>
      <p>
        {t[ship]} · {t[pay]}
      </p>
      <Items lines={lines} />
      <Breakdown sums={sums} />
      <p>{t.demo}</p>
      <div className="row">
        <button className="soft" onClick={() => window.print()}>
          <Printer size={16} />
          {t.receipt}
        </button>
        <Link className="primary" to="/catalog">
          {t.back}
        </Link>
      </div>
    </section>
  );
}

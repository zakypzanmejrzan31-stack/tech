import { useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ArrowDown,
  Watch,
  Droplets,
  Feather,
  Copy,
  Gift,
  Play,
  Snowflake,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useShop } from "./context";
import { money, featuredCode, picture } from "./store";
import { Dialog } from "./Common";

export function PromoCode() {
  const { t, notify } = useShop();
  const [copied, mark] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(featuredCode);
      notify({ text: "copied" });
      mark(true);
    } catch {
      window.prompt(t.copy, featuredCode);
    }
  }
  return (
    <button type="button" className="coupon" title={t.copy} onClick={copy}>
      <Gift size={15} />
      <span>{t.promoStrip}</span>
      <strong>{featuredCode}</strong>
      {copied ? <Check size={14} /> : <Copy size={13} />}
    </button>
  );
}

export function Film({ close }) {
  const { t } = useShop();
  const [vertical] = useState(
    () => matchMedia("(max-aspect-ratio: 9/10)").matches,
  );
  const src = picture(
    "assets/" + (vertical ? "watch-mobile" : "watch") + ".mp4",
  );
  const [failed, fail] = useState(false);
  return (
    <Dialog title={"HUAWEI WATCH GT 7 Pro"} close={close} wide>
      {failed ? (
        <a className="primary" href={src} download>
          {t.getFilm}
        </a>
      ) : (
        <video
          controls
          autoPlay
          playsInline
          onError={() => fail(true)}
          src={src}
          aria-label="HUAWEI WATCH GT 7 Pro"
        />
      )}
      <div className="filmBottom">
        <span>MeiAba Tech</span>
        <Link className="accent" to="/item/303" onClick={close}>
          {t.more}
          <ArrowUpRight size={17} />
        </Link>
      </div>
    </Dialog>
  );
}

function browse() {
  const target = document.getElementById("departments");
  if (!target) return;
  target.focus({ preventScroll: true });
  target.scrollIntoView({
    block: "start",
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}

export function Hero() {
  const { t, products } = useShop();
  const [playing, play] = useState(false);
  const watch = products.find((p) => p.id === 303);
  const art = useRef();
  function move(e) {
    if (
      !art.current ||
      e.pointerType !== "mouse" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    art.current.style.transform =
      "translate3d(" +
      x * 23 +
      "px," +
      y * 15 +
      "px,0) rotateY(" +
      x * 9 +
      "deg) rotateX(" +
      -y * 7 +
      "deg)";
  }
  if (!watch) return null;
  const features = [
    [Watch, t.screenType, watch.spec[0]],
    [Droplets, t.waterSeal, watch.spec[2] + " · IP69"],
    [Feather, t.caseWeight, watch.weight + " " + t.grams],
  ];
  return (
    <>
      <section
        className="hero"
        aria-labelledby="watchName"
        onPointerMove={move}
        onPointerLeave={() => {
          if (art.current) art.current.style.transform = "";
        }}
      >
        <img
          className="landscape"
          src="./assets/altai.webp"
          alt=""
          fetchpriority="high"
        />
        <div className="wrap heroInside">
          <div className="heroMain">
            <div className="heroText">
              <div className="kicker">
                {watch.brand}
                <span />
                {t.watch}
              </div>
              <h1 id="watchName">
                Watch GT 7 <i>Pro</i>
              </h1>
              <p>{t.endurance}</p>
              <div className="heroButtons">
                <Link className="primary" to={"/item/" + watch.id}>
                  {t.more}
                  <ArrowUpRight size={19} />
                </Link>
                <button className="watchButton" onClick={() => play(true)}>
                  <span>
                    <Play size={15} fill="currentColor" />
                  </span>
                  {t.playFilm}
                </button>
              </div>
            </div>
            <Link className="heroArt" to={"/item/" + watch.id}>
              <span ref={art}>
                <img
                  src={picture(watch.image)}
                  alt={watch.brand + " " + watch.name}
                  fetchpriority="high"
                />
              </span>
            </Link>
          </div>
          <div className="heroFoot">
            <dl className="features">
              {features.map(([Icon, label, value]) => (
                <div key={label}>
                  <dt>
                    <Icon aria-hidden="true" />
                    {label}
                  </dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <button
              className="browse"
              aria-label={t.seeCategories}
              onClick={browse}
            >
              {t.seeCategories}
              <span>
                <ArrowDown size={19} />
              </span>
            </button>
          </div>
        </div>
      </section>
      {playing && <Film close={() => play(false)} />}
    </>
  );
}

export function Offers() {
  const { t, products } = useShop();
  const audio = products.find((p) => p.id === 302);
  return (
    <section className="spotlights" aria-label={t.offers}>
      {audio && (
        <Link className="audioSpot" to={"/item/" + audio.id}>
          <img src={picture(audio.image)} alt="" loading="lazy" />
          <div>
            <h2>
              {audio.brand} {audio.name}
            </h2>
            <p>{t.audioIntro}</p>
            <strong>{money(audio.price)}</strong>
          </div>
          <span className="spotArrow">
            <ArrowUpRight size={21} />
          </span>
        </Link>
      )}
      <div className="ticket">
        <div className="ticketArt" aria-hidden="true">
          <Snowflake size={28} />
          −50%
        </div>
        <div className="ticketBody">
          <h2>{t.campaign}</h2>
          <PromoCode />
          <Link to="/gifts">
            {t.giftPick}
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

import { useState } from "react";
import {
  Gift,
  Music,
  Plane,
  HeartPulse,
  LampDesk,
  Briefcase,
  Palette,
} from "lucide-react";
import { useShop } from "./context";
import { Grid } from "./Product";
import { Crumbs, Empty } from "./Common";
import { money, sorts } from "./store";

const interests = {
  any: [Gift, []],
  music: [Music, ["phones", "earbuds"]],
  sport: [HeartPulse, ["watch", "earbuds"]],
  travel: [
    Plane,
    ["smartphone", "charger", "powerbank", "earbuds", "pad", "watch"],
  ],
  comfort: [LampDesk, ["robot", "fryer", "purifier", "kettle"]],
  creative: [Palette, ["pad", "notebook", "smartphone"]],
  desk: [Briefcase, ["notebook", "pad"]],
};
export function Gifts() {
  const { t, products } = useShop();
  const [interest, choose] = useState("any"),
    [limit, set] = useState(50000);
  const types = interests[interest][1];
  const matches = products
    .filter(
      (p) =>
        p.stock &&
        p.price <= limit &&
        (!types.length || types.includes(p.kind)),
    )
    .sort(sorts.rated);
  const reset = () => {
    set(50000);
    choose("any");
  };
  return (
    <>
      <Crumbs title={t.gifts} />
      <div className="finder">
        <div className="intro">
          <h1>{t.giftPick}</h1>
          <p>{t.giftHint}</p>
        </div>
        <div className="budget">
          <label>
            {t.budget}
            <strong>{money(limit)}</strong>
            <input
              type="range"
              min="10000"
              max="700000"
              step="5000"
              value={limit}
              onChange={(e) => set(+e.target.value)}
            />
          </label>
          <div className="picks">
            {[25000, 50000, 100000, 250000, 700000].map((n) => (
              <button key={n} aria-pressed={n === limit} onClick={() => set(n)}>
                {money(n)}
              </button>
            ))}
          </div>
        </div>
      </div>
      <h3>{t.interests}</h3>
      <div className="picks options">
        {Object.entries(interests).map(([k, [Icon]]) => (
          <button
            key={k}
            aria-pressed={k === interest}
            onClick={() => choose(k)}
          >
            <Icon size={17} />
            {t[k]}
          </button>
        ))}
      </div>
      {matches.length ? (
        <>
          <h2 className="heading">
            {t.matches} · {matches.length}
          </h2>
          <Grid list={matches} />
        </>
      ) : (
        <Empty
          title={t.empty}
          desc={t.noGift}
          icon={Gift}
          action={
            <button className="primary" onClick={reset}>
              {t.reset}
            </button>
          }
        />
      )}
    </>
  );
}

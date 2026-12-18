import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, ZoomIn } from "lucide-react";
import { useShop } from "./context";
import { Dialog, Photo } from "./Common";
import { Film } from "./Cinema";

export function Gallery({ p }) {
  const { t } = useShop();
  const [index, set] = useState(0);
  const [zoom, enlarge] = useState(false);
  const [playing, play] = useState(false);
  const start = useRef();
  const count = p.gallery.length;
  const move = (d) => set((old) => (old + d + count) % count);
  function arrows(e) {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key) || playing) return;
    e.stopPropagation();
    e.preventDefault();
    move(e.key === "ArrowRight" ? 1 : -1);
  }
  function swipe(e) {
    if (!start.current) return;
    const dx = start.current.clientX - e.changedTouches[0].clientX;
    const dy = start.current.clientY - e.changedTouches[0].clientY;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx));
    start.current = null;
  }
  function stage(big = false) {
    const Tag = big ? "div" : "button";
    return (
      <div
        className="slides"
        onTouchStart={(e) => (start.current = e.touches[0])}
        onTouchEnd={swipe}
      >
        <Tag
          className={big ? "zoom" : "stage"}
          {...(!big && { title: t.enlarge, onClick: () => enlarge(true) })}
        >
          <Photo p={p} index={index} key={index} />
          {!big && <ZoomIn size={22} />}
        </Tag>
        <span className="counter" aria-live="polite">
          {index + 1} / {count}
        </span>
        <button className="turn prev" title={t.prev} onClick={() => move(-1)}>
          <ChevronLeft size={20} />
        </button>
        <button className="turn next" title={t.next} onClick={() => move(1)}>
          <ChevronRight size={20} />
        </button>
      </div>
    );
  }
  return (
    <div
      className="gallery"
      onKeyDown={arrows}
      aria-label={t.photos}
      role="group"
    >
      {stage()}
      <div className="thumbs">
        {p.gallery.map((file, i) => (
          <button
            aria-label={t.photos + " " + (i + 1)}
            key={file}
            onClick={() => set(i)}
            aria-current={index === i}
          >
            <Photo p={p} index={i} />
          </button>
        ))}
        {p.id === 303 && (
          <button
            className="miniFilm"
            title={t.playFilm}
            onClick={() => play(true)}
          >
            <Play size={18} fill="currentColor" />
          </button>
        )}
      </div>
      {p.otherColors && (
        <p className="caption">
          {t.variants} {t[p.color].toLowerCase()}.
        </p>
      )}
      {zoom && (
        <Dialog
          title={p.brand + " " + p.name}
          close={() => enlarge(false)}
          wide
        >
          {stage(true)}
        </Dialog>
      )}
      {playing && <Film close={() => play(false)} />}
    </div>
  );
}

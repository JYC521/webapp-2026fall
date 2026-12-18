import { useEffect, useRef, useState } from "react";
import { deskTime } from "../lib/deskTime";
import coffee from "../assets/desk/coffee.webp";
import { createCoffeeSurface, surface } from "../lib/coffeeSurface";
import DeskTools from "./DeskTools";
import "../styles/desk.css";

// 固定分布，切換頁面時微塵不會重新定位。
const motes = Array.from({ length: 28 }, (_, i) => (
  <span
    key={i}
    style={{
      left: `${7 + (i * 37) % 71}%`,
      top: `${12 + (i * 29) % 80}%`,
      animationDuration: `${9 + i % 7}s`,
      animationDelay: `-${(i * 3.7) % 13}s`,
    }}
  />
));

function CoffeeSteam() {
  return (
    <svg className="desk-steam" viewBox="0 0 100 100" focusable="false">
      <path d="M35 95 C15 72 61 65 35 36 Q21 18 34 0" />
      <path d="M50 96 C77 67 22 56 53 29 Q67 13 56 0" />
      <path d="M65 95 C44 76 88 55 66 36 Q50 18 63 0" />
    </svg>
  );
}

function Coffee({ hidden }) {
  const canvas = useRef(null);
  const photo = useRef(null);
  const waves = useRef(null);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => waves.current?.stop();
    motion.addEventListener("change", stop);
    return () => {
      motion.removeEventListener("change", stop);
      stop();
    };
  }, []);

  useEffect(() => {
    if (hidden) waves.current?.stop();
  }, [hidden]);

  function ripple(e) {
    if (hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!photo.current.naturalWidth) return;
    waves.current ??= createCoffeeSurface(canvas.current, photo.current);
    const box = canvas.current.getBoundingClientRect();
    if (e.detail === 0) waves.current?.tap(.5, .5);
    else waves.current?.tap((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
  }

  function stir(e) {
    const cup = e.currentTarget;
    const box = cup.getBoundingClientRect();
    const offset = (e.clientX - box.left) / box.width - .5;
    cup.style.setProperty("--wind", offset * 48 + "deg");
  }

  return (
    <button className="desk-coffee" type="button" aria-label="輕點咖啡，泛起漣漪"
      onClick={ripple} onPointerMove={stir}
      onPointerLeave={e => e.currentTarget.style.removeProperty("--wind")}>
      <img src={coffee} alt="" ref={photo} loading="lazy" draggable={false} />
      <canvas className="coffee-surface" ref={canvas} aria-hidden="true" style={{
        left: (surface.x / 516 * 100) + "%",
        top: (surface.y / 526 * 100) + "%",
        width: (surface.width / 516 * 100) + "%",
        height: (surface.height / 526 * 100) + "%",
      }} />
      <CoffeeSteam />
    </button>
  );
}

const lampKey = "housemate.desk.lamp";

function useDeskTime() {
  const [period, setPeriod] = useState(deskTime);
  const [hidden, setHidden] = useState(document.hidden);

  useEffect(() => {
    let timer;
    function sync() {
      clearTimeout(timer);
      setHidden(document.hidden);
      if (document.hidden) return;
      const now = new Date();
      setPeriod(deskTime(now));
      timer = setTimeout(sync, 60000 - now.getSeconds() * 1000 - now.getMilliseconds());
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return { period, hidden };
}

function WindowLight({ hidden }) {
  const light = useRef(null);

  useEffect(() => {
    if (hidden) return;
    const pane = light.current;
    const motion = matchMedia("(min-width: 860px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame;
    let x, y;
    function paint() {
      frame = null;
      pane.style.translate = x + "px " + y + "px";
    }
    function shiftLight({ clientX, clientY }) {
      x = (clientX / window.innerWidth - 0.5) * 24;
      y = (clientY / window.innerHeight - 0.5) * 16;
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function stop() {
      window.removeEventListener("pointermove", shiftLight);
      cancelAnimationFrame(frame);
      frame = null;
      pane.style.translate = "";
    }
    function syncMotion() {
      if (motion.matches) window.addEventListener("pointermove", shiftLight);
      else stop();
    }
    syncMotion();
    motion.addEventListener("change", syncMotion);
    return () => {
      motion.removeEventListener("change", syncMotion);
      stop();
    };
  }, [hidden]);

  return <div className="desk-light" aria-hidden="true" ref={light}>{motes}</div>;
}

export default function DeskScene() {
  const { period, hidden } = useDeskTime();
  const night = period === "evening" || period === "late";
  const [lit, setLit] = useState(() => {
    try { return localStorage.getItem(lampKey) !== "off"; }
    catch { return true; }
  });

  function toggleLamp() {
    setLit(!lit);
    try { localStorage.setItem(lampKey, lit ? "off" : "on"); }
    catch { /* 無法儲存時仍可切換本頁燈光。 */ }
  }

  return (
    <>
      <div className="desk-scene" data-period={period} data-paused={hidden}
        data-lamp={night ? (lit ? "on" : "off") : undefined}>
        {!night && <WindowLight hidden={hidden} />}
        <div className="desk-plant" aria-hidden="true" />
        <Coffee hidden={hidden} />
        <DeskTools />
        <div className="desk-note" />
      </div>
      {night && (
        <button className="desk-lamp" type="button" aria-label="桌燈" aria-pressed={lit}
          title={lit ? "關閉桌燈" : "開啟桌燈"} onClick={toggleLamp} />
      )}
    </>
  );
}

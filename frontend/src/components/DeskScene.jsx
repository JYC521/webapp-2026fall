import { useEffect, useRef, useState } from "react";
import { deskTime } from "../lib/deskTime";
import coffee from "../assets/desk/coffee.webp";
import { createCoffeeSurface, surface } from "../lib/coffeeSurface";
import DeskTools from "./DeskTools";
import { CoffeeSteam, Dust } from "./DeskAtmosphere";
import { useMotion } from "../hooks/useMotion";
import "../styles/desk.css";

function Coffee() {
  const canvas = useRef(null);
  const photo = useRef(null);
  const waves = useRef(null);
  const { hidden, reduced, mode } = useMotion();

  useEffect(() => {
    if (hidden || reduced) waves.current?.stop();
    return () => waves.current?.stop();
  }, [hidden, reduced]);

  function ripple(e) {
    if (hidden || reduced) return;
    if (!photo.current.naturalWidth) return;
    waves.current ??= createCoffeeSurface(canvas.current, photo.current);
    const box = canvas.current.getBoundingClientRect();
    const x = e.detail ? (e.clientX - box.left) / box.width : .5;
    const y = e.detail ? (e.clientY - box.top) / box.height : .5;
    waves.current?.tap(x, y, mode === "full" ? 60 : 30);
  }

  function stir(e) {
    const cup = e.currentTarget;
    const box = cup.getBoundingClientRect();
    const offset = (e.clientX - box.left) / box.width - .5;
    cup.style.setProperty("--wind", offset * 48 + "deg");
  }

  return (
    <button className="desk-coffee" type="button" aria-label="輕點咖啡，泛起漣漪"
      onClick={ripple} onPointerMove={reduced || mode === "saver" ? undefined : stir}
      onPointerLeave={e => e.currentTarget.style.removeProperty("--wind")}>
      <img src={coffee} alt="" ref={photo} loading="lazy" draggable={false} />
      <canvas className="coffee-surface" ref={canvas} aria-hidden="true" style={{
        left: (surface.x / 516 * 100) + "%",
        top: (surface.y / 526 * 100) + "%",
        width: (surface.width / 516 * 100) + "%",
        height: (surface.height / 526 * 100) + "%",
      }} />
      {!reduced && mode !== "saver" && <CoffeeSteam />}
    </button>
  );
}

const lampKey = "housemate.desk.lamp";

function useDeskTime(hidden) {
  const [period, setPeriod] = useState(deskTime);

  useEffect(() => {
    let timer;
    function sync() {
      if (hidden) return;
      const now = new Date();
      setPeriod(deskTime(now));
      timer = setTimeout(sync, 60000 - now.getSeconds() * 1000 - now.getMilliseconds());
    }
    sync();
    return () => clearTimeout(timer);
  }, [hidden]);
  return period;
}

function WindowLight() {
  const { mode, pace, reduced } = useMotion();
  const light = useRef(null);

  useEffect(() => {
    if (pace !== "active") return;
    const pane = light.current;
    const motion = matchMedia("(min-width: 860px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame;
    let x, y, last = 0;
    function paint() {
      frame = null;
      last = performance.now();
      pane.style.translate = x + "px " + y + "px";
    }
    function shiftLight({ clientX, clientY }) {
      x = (clientX / window.innerWidth - 0.5) * 24;
      y = (clientY / window.innerHeight - 0.5) * 16;
      if (!frame) frame = setTimeout(paint, Math.max(0, 1000 / 30 - (performance.now() - last)));
    }
    function stop() {
      window.removeEventListener("pointermove", shiftLight);
      clearTimeout(frame);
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
  }, [pace]);

  return (
    <>
      <div className="desk-light" aria-hidden="true" ref={light} />
      {!reduced && mode !== "saver" && <Dust />}
    </>
  );
}

export default function DeskScene() {
  const { hidden, pace, mode } = useMotion();
  const period = useDeskTime(hidden);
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
      <div className="desk-scene" data-period={period} data-paused={hidden} data-pace={pace} data-mode={mode}
        data-lamp={night ? (lit ? "on" : "off") : undefined}>
        {!night && <WindowLight />}
        <div className="desk-plant" aria-hidden="true" />
        <Coffee />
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

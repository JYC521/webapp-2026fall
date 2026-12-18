import { useEffect, useState } from "react";
import { MotionContext, useMotion } from "../hooks/useMotion";

const modes = { full: "完整", balanced: "平衡", saver: "省電" };
const key = "housemate.motion";

const media = matchMedia("(prefers-reduced-motion: reduce)");

function savedMode() {
  try {
    const mode = localStorage.getItem(key);
    if (Object.hasOwn(modes, mode)) return mode;
  } catch { /* 無法存取偏好時使用預設值。 */ }
  return "balanced";
}

export function MotionProvider({ children }) {
  const [mode, setMode] = useState(savedMode);
  const [reduced, setReduced] = useState(media.matches);
  const [hidden, setHidden] = useState(document.hidden);
  const [idle, setIdle] = useState("active");

  useEffect(() => {
    function visibility() { setHidden(document.hidden); }
    function motion() { setReduced(media.matches); }
    document.addEventListener("visibilitychange", visibility);
    media.addEventListener("change", motion);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      media.removeEventListener("change", motion);
    };
  }, []);

  const automatic = mode === "balanced" && !hidden && !reduced;
  useEffect(() => {
    if (!automatic) return;
    let last, timer, stage;
    function update() {
      const elapsed = performance.now() - last;
      stage = elapsed >= 60000 ? "paused" : elapsed >= 15000 ? "slow" : "active";
      setIdle(stage);
      if (stage !== "paused") {
        timer = setTimeout(update, (stage === "slow" ? 60000 : 15000) - elapsed);
      }
    }
    function wake() {
      last = performance.now();
      if (stage === "active") return;
      clearTimeout(timer);
      update();
    }
    wake();
    const events = ["pointermove", "pointerdown", "keydown", "scroll", "wheel"];
    for (const name of events) window.addEventListener(name, wake, { passive: true, capture: true });
    return () => {
      clearTimeout(timer);
      for (const name of events) window.removeEventListener(name, wake, true);
    };
  }, [automatic]);

  function choose(value) {
    setMode(value);
    try { localStorage.setItem(key, value); }
    catch { /* 此分頁仍可切換模式。 */ }
  }

  const paused = hidden || reduced || mode === "saver";
  const pace = paused ? "paused" : automatic ? idle : "active";
  return (
    <MotionContext.Provider value={{ mode, choose, pace, reduced, hidden }}>
      {children}
    </MotionContext.Provider>
  );
}

export function MotionSelect() {
  const { mode, choose, reduced } = useMotion();
  return (
    <label className="motion-select" title={reduced ? "已依系統設定減少動態效果" : "桌面動畫模式"}>
      <span>動畫</span>
      <select aria-label="桌面動畫模式" value={mode} onChange={e => choose(e.target.value)}>
        {Object.entries(modes).map(([id, label]) => <option value={id} key={id}>{label}</option>)}
      </select>
    </label>
  );
}

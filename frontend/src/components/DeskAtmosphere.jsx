import { useEffect, useRef } from "react";
import { useMotion } from "../hooks/useMotion";

// 保留相位，降頻或切回分頁時從原位置繼續。
function useFrames(ref, draw, fullRate) {
  const { mode, pace, reduced } = useMotion();
  const time = useRef(0);
  useEffect(() => {
    const node = ref.current;
    if (reduced || mode === "saver" || pace === "paused") return;
    const fps = pace === "slow" ? 6 : mode === "full" ? fullRate : 24;
    let timer;
    function sync() {
      clearInterval(timer);
      if (!node.offsetWidth) return;
      let last = performance.now();
      timer = setInterval(() => {
        const now = performance.now();
        time.current += Math.min(now - last, 250) / 1000;
        last = now;
        draw(node, time.current);
      }, 1000 / fps);
    }
    const observer = new ResizeObserver(sync);
    observer.observe(node);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [ref, draw, fullRate, mode, pace, reduced]);
}

function drawSteam(canvas, time) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, 96, 96);
  // 疊加柔邊霧點，省去每幀對 SVG 路徑的模糊濾鏡。
  for (let i = 0; i < 3; i++) {
    const phase = time * (.19 + i * .02) + i / 3;
    for (let j = 0; j < 18; j++) {
      const t = (phase + j * .022) % 1;
      const x = 34 + i * 14 + (5 + t * 10) * Math.sin(t * 8 + i * 3 + time);
      const y = 88 - t * 84;
      const r = 5 + t * 10;
      const mist = ctx.createRadialGradient(x, y, 0, x, y, r);
      mist.addColorStop(0, "rgba(255,250,240," + .085 * Math.sin(Math.PI * t) + ")");
      mist.addColorStop(1, "rgba(255,250,240,0)");
      ctx.fillStyle = mist;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  }
}

export function CoffeeSteam() {
  const ref = useRef(null);
  useFrames(ref, drawSteam, 40);
  return <canvas className="desk-steam" width="96" height="96" aria-hidden="true" ref={ref} />;
}

function drift(container, time) {
  const dots = container.children;
  for (let i = 0; i < dots.length; i++) {
    const t = (time / (9 + i % 7) + i * .37) % 1;
    const x = Math.sin(t * 6 + i) * 14;
    const y = (t - .5) * (i % 2 ? 84 : -70);
    dots[i].style.transform = "translate(" + x + "px," + y + "px)";
    dots[i].style.opacity = .82 * Math.sin(Math.PI * t);
  }
}

export function Dust() {
  const ref = useRef(null);
  const { mode } = useMotion();
  useFrames(ref, drift, 40);
  return (
    <div className="desk-dust" aria-hidden="true" ref={ref}>
      {Array.from({ length: mode === "full" ? 28 : 10 }, (_, i) => (
        <span key={i} style={{ left: (3 + i * 37 % 65) + "%", top: (5 + i * 29 % 74) + "%" }} />
      ))}
    </div>
  );
}

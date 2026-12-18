import { useLayoutEffect, useRef, useState } from "react";

const key = "housemate.desk.v1";
const defaults = {
  pencil: { x: .52, y: .5, angle: -73 },
  clip: { x: .34, y: .74, angle: -38 },
  second: { x: .68, y: .94, angle: 18 },
};
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));

function readLayout() {
  try {
    const layout = JSON.parse(localStorage.getItem(key));
    if (Object.keys(defaults).every(id => {
      const item = layout?.[id];
      return item && [item.x, item.y, item.angle].every(Number.isFinite);
    })) return layout;
  } catch {
    // 無法使用本機儲存時，仍可在此分頁移動文具。
  }
  return defaults;
}

// 以兩側留白的比例記住中心點，依旋轉後的外框限制可移動範圍。
function geometry(id, item, area) {
  const pencil = id === "pencil";
  const radians = item.angle * Math.PI / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  const ratio = pencil ? 1 / 9 : 78 / 240;
  const w = cos + sin * ratio;
  const h = sin + cos * ratio;
  const size = Math.min(pencil ? 270 : 54, area.width * (pencil ? 1.8 : .43),
    area.width / w, area.height / h * (pencil ? .86 : .3));
  const halfW = size * w / 2;
  const halfH = size * h / 2;
  const x = clamp(item.x * area.width, halfW, area.width - halfW);
  const y = clamp(item.y * area.height, halfH, area.height - halfH);
  return { size, x, y };
}

function ToolArea({ ids, layout, save }) {
  const zone = useRef(null);
  const drag = useRef(null);
  const [area, setArea] = useState({ width: 0, height: 0 });
  const [preview, setPreview] = useState(null);

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setArea(entry.contentRect);
      drag.current = null;
      setPreview(null);
    });
    observer.observe(zone.current);
    return () => observer.disconnect();
  }, []);

  function move(id, dx, dy) {
    const item = layout[id];
    const start = geometry(id, item, area);
    const next = { ...item, x: (start.x + dx) / area.width, y: (start.y + dy) / area.height };
    const pos = geometry(id, next, area);
    next.x = pos.x / area.width;
    next.y = pos.y / area.height;
    const updated = { ...layout, [id]: next };

    // 兩枚迴紋針碰在一起時，將另一枚輕推開。
    const other = ids.find(name => name !== id);
    if (other) {
      const near = geometry(other, layout[other], area);
      if (Math.hypot(pos.x - near.x, pos.y - near.y) < pos.size * .8) {
        const gap = pos.size * .9;
        const direction = pos.y > area.height / 2 ? -1 : 1;
        updated[other] = { ...layout[other], y: (pos.y + direction * gap) / area.height };
      }
    }
    return updated;
  }

  function startDrag(e, id) {
    if (e.button !== 0 || drag.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id, pointer: e.pointerId, x: e.clientX, y: e.clientY,
      lastX: e.clientX, lastY: e.clientY, time: e.timeStamp };
  }

  function onDrag(e) {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    const dt = Math.max(12, e.timeStamp - d.time);
    d.vx = (e.clientX - d.lastX) / dt;
    d.vy = (e.clientY - d.lastY) / dt;
    d.moved = true;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.time = e.timeStamp;
    setPreview(move(d.id, dx, dy));
  }

  function finish(e) {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    drag.current = null;
    setPreview(null);
    if (e.type !== "pointerup") return;
    if (!d.moved) return rotate(d.id);
    const coast = e.timeStamp - d.time < 80 && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const drift = v => coast ? clamp(v * 48, -35, 35) : 0;
    save(move(d.id, e.clientX - d.x + drift(d.vx), e.clientY - d.y + drift(d.vy)));
  }

  function rotate(id) {
    const item = layout[id];
    save({ ...layout, [id]: { ...item, angle: item.angle + 15 } });
  }

  return (
    <div className={ids.length === 1 ? "desk-tools right" : "desk-tools left"} ref={zone}>
      {ids.map(id => {
        const item = (preview || layout)[id];
        const { x, y, size } = geometry(id, item, area);
        const name = id === "pencil" ? "鉛筆" : id === "clip" ? "迴紋針一" : "迴紋針二";
        const label = name + "，拖曳或方向鍵移動，點一下旋轉";
        return (
          <button key={id} type="button" title={label} aria-label={label}
            className={id === "pencil" ? "desk-pencil" : "desk-clip " + id}
            style={{ left: x, top: y, width: size, transform: `translate(-50%, -50%) rotate(${item.angle}deg)` }}
            onPointerDown={e => startDrag(e, id)} onPointerMove={onDrag}
            onPointerUp={finish} onLostPointerCapture={finish}
            onClick={e => { if (e.detail === 0) rotate(id); }}
            onKeyDown={e => {
              const delta = { ArrowUp: [0,-10], ArrowDown: [0,10], ArrowLeft: [-10,0], ArrowRight: [10,0] }[e.key];
              if (!delta) return;
              e.preventDefault();
              save(move(id, ...delta));
            }}
          />
        );
      })}
    </div>
  );
}

export default function DeskTools() {
  const [layout, setLayout] = useState(readLayout);
  function save(next) {
    setLayout(next);
    try {
      if (next === defaults) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // 儲存空間停用或已滿時保留目前的畫面。
    }
  }
  return (
    <>
      <ToolArea ids={["pencil"]} layout={layout} save={save} />
      <ToolArea ids={["clip", "second"]} layout={layout} save={save} />
      {layout !== defaults && (
        <button type="button" className="desk-reset" onClick={() => save(defaults)}>重置桌面</button>
      )}
    </>
  );
}

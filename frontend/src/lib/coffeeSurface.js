// coffee.webp 的液面範圍。取樣和畫面定位共用同一個橢圓。
export const surface = { x: 96, y: 88, width: 314, height: 318 };
const size = 160;
const radius = size / 2;
const step = 1000 / 120;

export function createCoffeeSurface(canvas, image) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  canvas.width = canvas.height = size;
  ctx.drawImage(image, surface.x, surface.y, surface.width, surface.height, 0, 0, size, size);
  const source = ctx.getImageData(0, 0, size, size).data;
  const frame = ctx.createImageData(size, size);
  const pixels = frame.data;
  const depth = new Float32Array(size * size);
  let current = new Float32Array(depth.length);
  let previous = new Float32Array(depth.length);
  for (let i = 0; i < depth.length; i++) {
    const distance = Math.hypot(i % size + .5 - radius, Math.floor(i / size) + .5 - radius);
    depth[i] = Math.max(0, radius - distance);
  }

  // 二維波動方程。杯壁外的鄰點取自身高度，讓波反射回杯內。
  function advance() {
    for (let i = size; i < current.length - size; i++) {
      if (depth[i] < 1) continue;
      const h = current[i];
      const laplacian = (depth[i - 1] >= 1 ? current[i - 1] : h)
        + (depth[i + 1] >= 1 ? current[i + 1] : h)
        + (depth[i - size] >= 1 ? current[i - size] : h)
        + (depth[i + size] >= 1 ? current[i + size] : h) - 4 * h;
      previous[i] = h + .982 * (h - previous[i]) + .44 * laplacian;
    }
    [previous, current] = [current, previous];
  }

  function render() {
    for (let i = size; i < depth.length - size; i++) {
      if (depth[i] < 2) continue;
      const dx = current[i + 1] - current[i - 1];
      const dy = current[i + size] - current[i - size];
      // 以波面斜率偏移取樣位置，靠近杯壁時限制位移，避免拉到陶瓷。
      const slope = Math.hypot(dx, dy);
      const shift = Math.min(5, (depth[i] - 1.5) / (slope + .001));
      const x = i % size + dx * shift;
      const y = Math.floor(i / size) + dy * shift;
      const u = x - Math.floor(x), v = y - Math.floor(y);
      const from = 4 * (Math.floor(y) * size + Math.floor(x));
      const light = Math.max(-16, Math.min(54, (dx + dy) * 32));
      // 雙線性內插讓泡沫在次像素位移時也能平順移動。
      for (let c = 0; c < 3; c++) {
        const j = from + c, k = j + size * 4;
        pixels[i * 4 + c] = (source[j] * (1 - u) + source[j + 4] * u) * (1 - v)
          + (source[k] * (1 - u) + source[k + 4] * u) * v + light;
      }
      pixels[i * 4 + 3] = 255 * Math.min(1, slope * 8);
    }
    ctx.putImageData(frame, 0, 0);
  }

  let request, last, remaining = 0, elapsed = 0;
  let nextDraw, drawInterval;
  function tick(now) {
    elapsed += Math.min(64, now - last);
    last = now;
    while (elapsed >= step && remaining) {
      advance();
      remaining--;
      elapsed -= step;
    }
    if (!remaining) return stop();
    if (now >= nextDraw) {
      render();
      nextDraw += drawInterval;
      if (nextDraw < now) nextDraw = now + drawInterval;
    }
    request = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(request);
    request = null;
    remaining = elapsed = 0;
    current.fill(0);
    previous.fill(0);
    ctx.clearRect(0, 0, size, size);
  }

  function tap(x, y, fps) {
    drawInterval = 1000 / fps;
    nextDraw = performance.now();
    // 點到杯柄或杯墊時，擾動從最近的液面邊緣開始。
    const scale = size / Math.max(1, Math.hypot(x - .5, y - .5) / .41);
    const cx = radius + (x - .5) * scale, cy = radius + (y - .5) * scale;
    for (let i = 0; i < depth.length; i++) {
      if (depth[i] < 1) continue;
      const d2 = (i % size - cx) ** 2 + (Math.floor(i / size) - cy) ** 2;
      previous[i] += 2.8 * Math.exp(-d2 / 38);
    }
    remaining = 320;
    if (!request) {
      last = performance.now();
      request = requestAnimationFrame(tick);
    }
  }

  return { tap, stop };
}

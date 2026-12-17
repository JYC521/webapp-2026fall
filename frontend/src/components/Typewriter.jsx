import { useEffect, useState } from "react";

const TYPE_MS = 110; // 打一個字
const DELETE_MS = 45; // 刪一個字
const HOLD_MS = 1800; // 打完停留
const GAP_MS = 400; // 刪完到下一句

/** 逐字打出一句、停一下、從尾巴逐字刪掉，再換下一句，無限循環。
 *  使用者開了「減少動態效果」就只顯示第一句。 */
export default function Typewriter({ phrases, className }) {
  const [reduced] = useState(
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
  );
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(0);
  const [deleting, setDeleting] = useState(false);

  // Array.from 依字元切，不會把 emoji 等組合字切壞
  const chars = Array.from(phrases[index]);

  useEffect(() => {
    if (reduced) return;
    let delay;
    let step;
    if (!deleting && length < chars.length) {
      delay = TYPE_MS;
      step = () => setLength(length + 1);
    } else if (!deleting) {
      delay = HOLD_MS;
      step = () => setDeleting(true);
    } else if (length > 0) {
      delay = DELETE_MS;
      step = () => setLength(length - 1);
    } else {
      delay = GAP_MS;
      step = () => {
        setDeleting(false);
        setIndex((index + 1) % phrases.length);
      };
    }
    const timer = window.setTimeout(step, delay);
    return () => window.clearTimeout(timer);
  }, [reduced, deleting, length, chars.length, index, phrases.length]);

  if (reduced) return <p className={className}>{phrases[0]}</p>;

  // 打字或刪除時游標保持實心，停住時才閃爍
  const idle = !deleting && length === chars.length;
  return (
    <p className={className}>
      {/* 讀螢幕軟體只念完整的第一句，不跟著逐字變動 */}
      <span className="visually-hidden">{phrases[0].replace(/\n/g, "")}</span>
      <span aria-hidden="true">
        {chars.slice(0, length).join("")}
        <span className={idle ? "caret blinking" : "caret"} />
      </span>
    </p>
  );
}

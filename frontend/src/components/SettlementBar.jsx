import { money } from "../lib/format";

export default function SettlementBar({ count, total, busy, onClear, onSettle }) {
  return (
    <div className="settlement-bar">
      <span role="status" aria-atomic="true">
        已選 {count} 筆，合計 <strong className="figure">{money(total)}</strong>
      </span>
      <div className="row-actions">
        <button className="quiet" disabled={busy} onClick={onClear}>清除選取</button>
        <button disabled={busy} onClick={onSettle}>
          {busy ? "結算中…" : `結算所選 ${count} 筆`}
        </button>
      </div>
    </div>
  );
}

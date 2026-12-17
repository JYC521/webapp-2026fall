import { useEffect, useRef } from "react";
import { money, shortDate } from "../lib/format";
import Avatar from "./ui/Avatar";

export default function ExpenseRow({ expense, justAdded, payer, me, selected, onToggle, onEdit, onDelete }) {
  const { spent_on, description, shares, due_on, amount } = expense;
  const row = useRef(null);
  useEffect(() => {
    if (justAdded) row.current?.scrollIntoView({ block: "nearest" });
  }, [justAdded]);

  return (
    <li ref={row} className={`expense-row${selected ? " selected" : ""}${justAdded ? " just-added" : ""}`}>
      <label className="check expense-check">
        <input type="checkbox" checked={selected} onChange={onToggle} />
        <time dateTime={spent_on} className="date-col">{shortDate(spent_on)}</time>
        <span className="row-title">{description}</span>
        <span className="figure">{money(amount)}</span>
      </label>
      <div className="expense-details">
        <span className="payer">
          <Avatar member={payer} size={24} />
          <span>{payer.username} 墊付</span>
        </span>
        <span>{Object.keys(shares).length} 人分攤</span>
        <span>{shares[me] === undefined ? "你未分攤" : `你分攤 ${money(shares[me])}`}</span>
        {due_on && <span>繳款期限 {due_on}</span>}
        <span className="row-actions">
          <button className="quiet" onClick={onEdit}>編輯</button>
          <button className="quiet danger" onClick={onDelete}>刪除</button>
        </span>
      </div>
    </li>
  );
}

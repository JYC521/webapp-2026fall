import EmptyState from "../components/ui/EmptyState";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useOutletContext } from "react-router-dom";
import ConfirmDialog from "../components/ConfirmDialog";
import { api } from "../lib/api";
import { money, shortDate, settlementStamp } from "../lib/format";

export default function History() {
  const { expenses, settlements, group, groupId, me, nameOf, run } = useOutletContext();
  const [undoId, setUndoId] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();
  const [newId] = useState(location.state?.settlementId);
  const [stamped, setStamped] = useState(false);
  const newRecord = useRef(null);
  const expandedId = settlements.find((s) => s.id === newId)?.id ?? settlements[0]?.id;

  // 消耗這次導頁的提示，重新整理或上一頁再返回時不重播。
  useEffect(() => {
    if (location.state?.settlementId == null) return;
    newRecord.current?.scrollIntoView({ block: "start" });
    navigate(".", { replace: true, state: null });
  }, [location.state, navigate]);

  return (
    <section className="block receipt-book">
      <div className="block-head">
        <h2 className="block-title">結算紀錄</h2>
        {settlements.length > 0 && <span className="block-note">{settlements.length} 次</span>}
      </div>

      {settlements.length === 0 ? (
        <EmptyState art="receipt" title="尚無結算紀錄。">在帳本勾選項目即可結算。</EmptyState>
      ) : (
        settlements.map((s) => {
          const covered = expenses.filter((e) => e.settlement_id === s.id);
          const total = covered.reduce((sum, e) => sum + e.amount, 0);
          const paid = s.transfers
            .filter((t) => t.from_member_id === me)
            .reduce((sum, t) => sum + t.amount, 0);
          const received = s.transfers
            .filter((t) => t.to_member_id === me)
            .reduce((sum, t) => sum + t.amount, 0);

          return (
            <details
              key={s.id}
              className="settlement"
              open={s.id === expandedId}
              ref={s.id === newId ? newRecord : null}
            >
              <summary>
                <span className="row-main">
                  <span className="row-title">
                    {nameOf(s.initiated_by_member_id)} 結算 {covered.length} 筆
                  </span>
                  <span className="row-meta">
                    {settlementStamp(s.created_at)}，共 {money(total)}
                  </span>
                </span>
                {paid > 0 ? (
                  <span className="figure debit">你付 {money(paid)}</span>
                ) : received > 0 ? (
                  <span className="figure">你收 {money(received)}</span>
                ) : (
                  <span className="figure muted-figure">與你無關</span>
                )}
              </summary>

              <div className="settlement-body">
                <div className="receipt-head">
                  <h4 className="block-title">應付款</h4>
                  <span
                    className={s.id === newId && !stamped ? "stamp just-settled" : "stamp"}
                    onAnimationEnd={() => setStamped(true)}
                  >
                    已結算
                  </span>
                </div>
                {s.transfers.length === 0 ? (
                  <p className="empty">無需轉帳，各自負擔已相抵。</p>
                ) : (
                  <ul className="rows">
                    {s.transfers.map((t) => (
                      <li key={t.id} className="row">
                        <div className="row-main">
                          {nameOf(t.from_member_id)}
                          <span className="balance-verb">付給</span>
                          {nameOf(t.to_member_id)}
                          <span className="row-meta">
                            {t.paid_at ? `已收款 ${settlementStamp(t.paid_at)}` : "待付款"}
                          </span>
                          {!t.paid_at && t.due_on && <span className="row-meta">繳款期限 {t.due_on}</span>}
                          {!t.paid_at && t.to_member_id === me && (
                            <button
                              className="quiet"
                              onClick={() =>
                                run(() =>
                                  api(
                                    `/groups/${groupId}/settlements/${s.id}/transfers/${t.id}/paid`,
                                    { method: "POST" }
                                  )
                                )
                              }
                            >
                              確認收到
                            </button>
                          )}
                        </div>
                        {/* 紅色只代表「你要付出去的錢」，收進來的用一般墨色 */}
                        <span className={t.from_member_id === me ? "figure debit" : "figure"}>
                          {money(t.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                <h4 className="block-title">涵蓋項目</h4>
                <ul className="rows">
                  {covered.map((e) => (
                    <li key={e.id} className="row settled">
                      <div className="row-main">
                        <span className="date-col">{shortDate(e.spent_on)}</span>
                        <span className="row-title">{e.description}</span>
                        <span className="row-meta">
                          {nameOf(e.payer_member_id)} 墊付，
                          {Object.keys(e.shares).length} 人分攤
                        </span>
                      </div>
                      <span className="figure">{money(e.amount)}</span>
                    </li>
                  ))}
                </ul>

                {s.transfers.some((t) => t.paid_at) ? (
                  <p className="empty">已有人確認收款，這次結算不能復原。</p>
                ) : (s.initiated_by_member_id === me || group.i_am_admin) && (
                  <>
                    <button
                      className="quiet danger"
                      onClick={() => setUndoId(s.id)}
                    >
                      復原這次結算
                    </button>
                    <p className="empty">復原後，涵蓋的項目會退回未結，可以再編輯。</p>
                  </>
                )}
              </div>
            </details>
          );
        })
      )}
      {undoId !== null && (
        <ConfirmDialog
          danger title="復原這次結算"
          onCancel={() => setUndoId(null)}
          onConfirm={() => {
            const id = undoId;
            setUndoId(null);
            run(() => api(`/groups/${groupId}/settlements/${id}`, { method: "DELETE" }));
          }}
        >
          <p>涵蓋的項目會退回帳本，可以再編輯。</p>
        </ConfirmDialog>
      )}
    </section>
  );
}

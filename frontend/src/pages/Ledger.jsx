import EmptyState from "../components/ui/EmptyState";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { api } from "../lib/api";
import { money, taipeiDate } from "../lib/format";
import ExpenseRow from "../components/ExpenseRow";
import SettlementBar from "../components/SettlementBar";
import ExpenseForm from "../components/ExpenseForm";
import ConfirmDialog from "../components/ConfirmDialog";

function dueLabel(dueOn, today) {
  if (!dueOn) return "未設期限";
  if (dueOn < today) return `已逾期（期限 ${dueOn}）`;
  if (dueOn === today) return "今天到期";
  return `期限 ${dueOn}`;
}

/** MS2：一進帳本就在最上方看到快到期與待付款的項目。金額都直接取自後端。 */
function PaymentReminders({ expenses, settlements, groupId, me, nameOf }) {
  const today = taipeiDate();
  const tomorrow = taipeiDate(1);
  // 與後端到期提醒同一個範圍：今天或明天到期，以及已逾期的未結分攤。
  const dueSoon = expenses.filter(
    (e) => !e.is_settled && e.due_on && e.due_on <= tomorrow &&
      e.payer_member_id !== me && (e.shares[me] ?? 0) > 0
  );
  const unpaid = settlements.flatMap((s) =>
    s.transfers.filter((t) => t.from_member_id === me && !t.paid_at)
  );
  if (dueSoon.length === 0 && unpaid.length === 0) return null;

  return (
    <section className="block reminders">
      <div className="block-head">
        <h2 className="block-title">快到期與待付款</h2>
        <span className="block-note">{dueSoon.length + unpaid.length} 筆</span>
      </div>
      <ul className="rows">
        {dueSoon.map((e) => (
          <li key={`expense-${e.id}`} className="row">
            <div className="row-main">
              <span className="row-title">{e.description}</span>
              <span className="row-meta">
                {e.due_on === tomorrow ? "明天到期" : dueLabel(e.due_on, today)}
                ，尚未結算，應付 {nameOf(e.payer_member_id)}
              </span>
            </div>
            <span className="figure debit">{money(e.shares[me])}</span>
          </li>
        ))}
        {unpaid.map((t) => (
          <li key={`transfer-${t.id}`} className="row">
            <div className="row-main">
              <span className="row-title">待付款給 {nameOf(t.to_member_id)}</span>
              <span className="row-meta">
                {dueLabel(t.due_on, today)}，對方確認收到後才算付清。{" "}
                <Link to={`/g/${groupId}/history`}>查看結算紀錄</Link>
              </span>
            </div>
            <span className="figure debit">{money(t.amount)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Ledger() {
  const { group, expenses, debts, settlements, groupId, me, nameOf, run, reload } = useOutletContext();
  const navigate = useNavigate();
  const [selected, setSelected] = useState([]);
  const [editing, setEditing] = useState(null);
  const [addedId, setAddedId] = useState(null);
  const [adding, setAdding] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [settling, setSettling] = useState(false);
  const formStart = useRef(null);

  useEffect(() => {
    if (editing || adding) formStart.current?.scrollIntoView({ block: "start" });
  }, [editing, adding]);

  const unsettled = expenses.filter((e) => !e.is_settled);
  const selectedExpenses = unsettled.filter((expense) => selected.includes(expense.id));
  const total = selectedExpenses.reduce((sum, e) => sum + e.amount, 0);
  const members = new Map(group.members.map((member) => [member.id, member]));
  const myDebts = debts.filter((d) => d.from_member_id === me || d.to_member_id === me);
  const otherDebts = debts.filter((d) => d.from_member_id !== me && d.to_member_id !== me);

  const toggle = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  function closeForm() {
    setAdding(false);
    setEditing(null);
  }

  async function settle() {
    setConfirming(false);
    if (settling || !selectedExpenses.length) return;
    setSettling(true);
    let settlement;
    const ok = await run(async () => {
      settlement = await api(`/groups/${groupId}/settlements`, {
        method: "POST",
        body: { expense_ids: selectedExpenses.map((expense) => expense.id) },
      });
    });
    setSettling(false);
    if (ok) navigate(`/g/${groupId}/history`, { state: { settlementId: settlement.id } });
  }

  async function deleteExpense() {
    const id = deleting.id;
    setDeleting(null);
    const ok = await run(() => api(`/groups/${groupId}/expenses/${id}`, { method: "DELETE" }));
    if (ok && editing?.id === id) closeForm();
  }

  return (
    <div className="ledger-paper">
      <PaymentReminders expenses={expenses} settlements={settlements} groupId={groupId} me={me} nameOf={nameOf} />
      <section className="block">
        <div className="block-head">
          <h2 className="block-title">結餘</h2>
          <span className="block-note">依據 {unsettled.length} 筆未結項目</span>
        </div>

        {debts.length === 0 ? (
          <p className="empty">目前無未結款項。</p>
        ) : (
          <>
            {myDebts.length === 0 ? (
              <p className="empty">你目前沒有應收或應付款項。</p>
            ) : (
              <ul className="rows">
                {myDebts.map((d, i) => {
                  const iOwe = d.from_member_id === me;
                  return (
                    <li key={i} className={iOwe ? "row balance-row owe" : "row balance-row"}>
                      <div className="row-main">
                        <span className="balance-verb">{iOwe ? "應付" : "應收"}</span>
                        <span className="balance-name">
                          {nameOf(iOwe ? d.to_member_id : d.from_member_id)}
                        </span>
                      </div>
                      <span className={iOwe ? "figure debit" : "figure"}>{money(d.amount)}</span>
                    </li>
                  );
                })}
              </ul>
            )}

            {otherDebts.length > 0 && (
              <div className="subledger">
                <h3 className="block-title">其他成員之間</h3>
                <ul className="rows">
                  {otherDebts.map((d, i) => (
                    <li key={i} className="row">
                      <div className="row-main">
                        {nameOf(d.from_member_id)}
                        <span className="balance-verb">應付</span>
                        {nameOf(d.to_member_id)}
                      </div>
                      <span className="figure">{money(d.amount)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </section>

      <section className="block">
        <div className="block-head" ref={formStart}>
          <h2 className="block-title">未結項目</h2>
          {!adding && !editing && <button onClick={() => setAdding(true)}>新增項目</button>}
        </div>

        {(adding || editing) && (
          <ExpenseForm
            key={editing?.id ?? "new"}
            groupId={groupId}
            members={group.members}
            myMemberId={me}
            editing={editing}
            onSaved={(saved) => {
              if (!editing) setAddedId(saved.id);
              closeForm();
              reload();
            }}
            onCancel={closeForm}
          />
        )}

        {unsettled.length === 0 ? (
          !adding && (
            <EmptyState art="wallet" title="沒有未結項目。">
              點選「新增項目」記錄共同支出。
            </EmptyState>
          )
        ) : (
          <>
            <div className="expense-toolbar">
              <span>勾選要一起結算的項目</span>
              <button className="quiet" onClick={() => setSelected(unsettled.map((e) => e.id))}>
                全選
              </button>
            </div>
            <ul className="rows expense-list">
              {unsettled.map((e) => (
                <ExpenseRow
                  key={e.id}
                  expense={e}
                  justAdded={e.id === addedId}
                  payer={members.get(e.payer_member_id) ?? {
                    id: e.payer_member_id, username: nameOf(e.payer_member_id),
                  }}
                  me={me}
                  selected={selected.includes(e.id)}
                  onToggle={() => toggle(e.id)}
                  onEdit={() => setEditing(e)}
                  onDelete={() => setDeleting(e)}
                />
              ))}
            </ul>
            {selectedExpenses.length > 0 && (
              <SettlementBar
                count={selectedExpenses.length}
                total={total}
                busy={settling}
                onClear={() => setSelected([])}
                onSettle={() => setConfirming(true)}
              />
            )}
          </>
        )}
      </section>
      {deleting && (
        <ConfirmDialog danger title="刪除支出" onCancel={() => setDeleting(null)} onConfirm={deleteExpense}>
          <p>確定刪除「{deleting.description}」{money(deleting.amount)}？刪除後無法復原。</p>
        </ConfirmDialog>
      )}
      {confirming && selectedExpenses.length > 0 && (
        <ConfirmDialog title="確認結算" onCancel={() => setConfirming(false)} onConfirm={settle}>
          <p>結算 {selectedExpenses.length} 筆，共 {money(total)}。</p>
          <p>結算後項目將鎖定。若要修改，可在確認收款前復原結算。</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

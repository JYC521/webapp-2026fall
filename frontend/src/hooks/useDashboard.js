import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { taipeiDate, taipeiStamp } from "../lib/format";

const WEEK_MS = 7 * 86_400_000;

/** 單一 API 失敗（例如已停用的成員看不到共居資料）時給預設值，不讓整頁壞掉。 */
const soft = (promise, fallback) => promise.catch(() => fallback);

async function loadGroup(id) {
  const base = `/groups/${id}`;
  const [group, expenses, debts, settlements, schedules, chores, inbox] = await Promise.all([
    api(base),
    api(`${base}/expenses`),
    api(`${base}/balance`),
    api(`${base}/settlements`),
    soft(api(`${base}/garbage-schedules`), []),
    soft(api(`${base}/chores`), []),
    soft(api(`${base}/notifications`), { unread_count: 0, items: [] }),
  ]);
  return { group, expenses, debts, settlements, schedules, chores, inbox };
}

/** 12/18 19:30 */
export const shortStamp = (iso) => taipeiStamp(iso).slice(5).replace("-", "/");
/** 2026-12-18 → 12/18 */
const shortDay = (day) => day.slice(5).replace("-", "/");

function dueText(dueOn, today, tomorrow) {
  if (!dueOn) return null;
  if (dueOn < today) return `已逾期（${shortDay(dueOn)}）`;
  if (dueOn === today) return "今天到期";
  if (dueOn === tomorrow) return "明天到期";
  return `${shortDay(dueOn)} 到期`;
}

/** 把一個群組的原始資料整理成：我的應付應收、近況、待辦。規則與帳本、共居頁一致。 */
function summarize({ group, expenses, debts, settlements, schedules, chores, inbox }) {
  const me = group.my_member_id;
  const nameOf = (id) => group.members.find((m) => m.id === id)?.username ?? `成員 ${id}`;
  const today = taipeiDate();
  const tomorrow = taipeiDate(1);
  const now = Date.now();
  const where = { groupId: group.id, groupName: group.name };

  const unpaid = settlements.flatMap((s) => s.transfers.filter((t) => !t.paid_at));
  const iPay = unpaid.filter((t) => t.from_member_id === me);
  const iGet = unpaid.filter((t) => t.to_member_id === me);
  const sum = (list) => list.reduce((total, x) => total + x.amount, 0);

  // 應付／應收只算還沒結算的項目（與帳本的結餘相同）。
  // 已結算、待確認收款的轉帳不算進金額，只放進待辦提醒。
  const owe = sum(debts.filter((d) => d.from_member_id === me));
  const owed = sum(debts.filter((d) => d.to_member_id === me));

  const todos = [];
  for (const t of iPay) {
    todos.push({
      ...where, key: `pay-${t.id}`, kind: "pay", tag: "付款",
      title: `付款給 ${nameOf(t.to_member_id)}`, amount: t.amount,
      note: dueText(t.due_on, today, tomorrow) ?? "對方確認收到後才算付清",
      urgent: Boolean(t.due_on && t.due_on <= today),
      sort: t.due_on ?? today, to: `/g/${group.id}/history`,
    });
  }
  for (const t of iGet) {
    todos.push({
      ...where, key: `get-${t.id}`, kind: "get", tag: "收款",
      title: `確認收到 ${nameOf(t.from_member_id)} 的付款`, amount: t.amount,
      note: "收到錢後按「確認收到」", sort: t.due_on ?? today, to: `/g/${group.id}/history`,
    });
  }
  // 與帳本最上方的提醒同一個範圍：今天、明天到期或已逾期，而且我有分攤、不是我墊的
  for (const e of expenses) {
    if (e.is_settled || !e.due_on || e.due_on > tomorrow) continue;
    if (e.payer_member_id === me || !(e.shares[me] > 0)) continue;
    todos.push({
      ...where, key: `due-${e.id}`, kind: "due", tag: "到期",
      title: `「${e.description}」${dueText(e.due_on, today, tomorrow)}`, amount: e.shares[me],
      note: `應付 ${nameOf(e.payer_member_id)}，尚未結算`, urgent: e.due_on < today,
      sort: e.due_on, to: `/g/${group.id}`,
    });
  }
  // 我負責、一週內（含已過時間）還沒完成的家務
  for (const c of chores) {
    const at = Date.parse(c.scheduled_at);
    if (c.completed_at || c.assigned_member_id !== me || at > now + WEEK_MS) continue;
    todos.push({
      ...where, key: `chore-${c.id}`, kind: "chore", tag: "家務",
      title: c.title, note: `${shortStamp(c.scheduled_at)}${at < now ? "，時間已過" : ""}，輪到你`,
      urgent: at < now, sort: taipeiStamp(c.scheduled_at), to: `/g/${group.id}/household?date=${taipeiStamp(c.scheduled_at).slice(0, 10)}`,
    });
  }
  // 共居頁標紅的車班：還沒過、沒人承接、也沒有人登記空檔
  const assigned = (s) => chores.some((c) =>
    c.garbage_schedule_id === s.id && Date.parse(c.scheduled_at) === Date.parse(s.arrives_at));
  const upcoming = schedules
    .filter((s) => !s.is_past)
    .sort((a, b) => Date.parse(a.arrives_at) - Date.parse(b.arrives_at));
  for (const s of upcoming) {
    if (assigned(s) || s.available_member_ids.length > 0) continue;
    todos.push({
      ...where, key: `truck-${s.id}`, kind: "truck", tag: "垃圾車",
      title: `${s.location}的垃圾車沒人有空`, note: `${shortStamp(s.arrives_at)}，補登空檔或承接`,
      urgent: true, sort: taipeiStamp(s.arrives_at), to: `/g/${group.id}/household?date=${taipeiStamp(s.arrives_at).slice(0, 10)}`,
    });
  }

  const nextTruck = upcoming[0];
  return {
    id: group.id,
    name: group.name,
    members: group.members,
    owe,
    owed,
    unread: inbox.unread_count,
    unsettledCount: expenses.filter((e) => !e.is_settled).length,
    nextTruck: nextTruck && `${shortStamp(nextTruck.arrives_at)} ${nextTruck.location}`,
    todos,
  };
}

/** 群組列表頁用：先拿到群組清單，再逐一載入每個群組的細節。 */
export function useDashboard(groups) {
  const [details, setDetails] = useState({});

  useEffect(() => {
    if (!groups) return;
    let disposed = false;
    for (const g of groups) {
      loadGroup(g.id).then(
        (raw) => !disposed && setDetails((prev) => ({ ...prev, [g.id]: summarize(raw) })),
        () => !disposed && setDetails((prev) => ({ ...prev, [g.id]: { failed: true } })),
      );
    }
    return () => { disposed = true; };
  }, [groups]);

  const loaded = groups?.map((g) => details[g.id]).filter(Boolean) ?? [];
  const ready = Boolean(groups) && loaded.length === groups.length;
  const ok = loaded.filter((d) => !d.failed);
  return {
    details,
    ready,
    failed: loaded.length - ok.length,
    owe: ok.reduce((total, d) => total + d.owe, 0),
    owed: ok.reduce((total, d) => total + d.owed, 0),
    todos: ok.flatMap((d) => d.todos).sort((a, b) =>
      Number(Boolean(b.urgent)) - Number(Boolean(a.urgent)) || a.sort.localeCompare(b.sort)),
  };
}

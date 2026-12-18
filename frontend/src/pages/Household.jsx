import Skeleton from "../components/ui/Skeleton";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useOutletContext, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import ConfirmDialog from "../components/ConfirmDialog";
import { shortDate, taipeiDate, taipeiStamp } from "../lib/format";
import { eventDay, eventsOn, householdEvents, midnight } from "../lib/household";
import WeekCalendar from "../components/household/WeekCalendar";
import DayTimeline from "../components/household/DayTimeline";
import AvailabilityGrid from "../components/household/AvailabilityGrid";
import "../styles/household.css";

const toInput = (iso) => iso ? taipeiStamp(iso).replace(" ", "T") : "";
const toISO = (local) => `${local}:00+08:00`;
const empty = { availabilities: [], "garbage-schedules": [], chores: [] };

function DateField({ label, value, onChange }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="datetime-local" value={value} onChange={(e) => onChange(e.target.value)} required />
    </label>
  );
}

function EntryForm({ title, onSave, onCancel, encode, children, canSave = true }) {
  const [busy, setBusy] = useState(false);
  return (
    <form className="entry-form" onSubmit={async (e) => {
      e.preventDefault();
      setBusy(true);
      try {
        await onSave(encode());
      } finally {
        setBusy(false);
      }
    }}>
      <h3>{title}</h3>
      {children}
      <div className="actions">
        <button disabled={busy || !canSave}>儲存</button>
        <button type="button" className="ghost" disabled={busy} onClick={onCancel}>取消</button>
      </div>
    </form>
  );
}

function AvailabilityForm({ row, ...actions }) {
  const [starts, setStarts] = useState(toInput(row.starts_at));
  const [ends, setEnds] = useState(toInput(row.ends_at));
  return (
    <EntryForm {...actions} title={row.id ? "編輯空檔" : "新增空檔"}
      encode={() => ({ starts_at: toISO(starts), ends_at: toISO(ends) })}>
      <div className="grid-2">
        <DateField label="開始時間" value={starts} onChange={setStarts} />
        <DateField label="結束時間" value={ends} onChange={setEnds} />
      </div>
    </EntryForm>
  );
}

function GarbageForm({ row, ...actions }) {
  const [time, setTime] = useState(toInput(row.arrives_at));
  const [location, setLocation] = useState(row.location ?? "");
  return (
    <EntryForm {...actions} title={row.id ? "編輯垃圾車時間" : "新增垃圾車時間"}
      encode={() => ({ arrives_at: toISO(time), location: location.trim() })}>
      <div className="grid-2">
        <DateField label="抵達時間" value={time} onChange={setTime} />
        <label className="field">
          <span>停靠地點</span>
          <input required maxLength={200} value={location} onChange={(e) => setLocation(e.target.value)} />
        </label>
      </div>
    </EntryForm>
  );
}

function ChoreForm({ row, members, schedules, ...actions }) {
  const [title, setTitle] = useState(row.title ?? "");
  const [scheduled, setScheduled] = useState(toInput(row.scheduled_at));
  const [assigned, setAssigned] = useState(row.assigned_member_id ?? "");
  const [linked, setLinked] = useState(row.garbage_schedule_id ?? "");
  const [weekly, setWeekly] = useState(Boolean(row.rotation_member_ids));
  const [rotation, setRotation] = useState(() => (row.rotation_member_ids ?? [])
    .filter((id) => members.some((member) => member.id === id && member.status === "active")));
  const choices = members.filter((member) => member.status === "active");
  const slot = schedules.find((schedule) => schedule.id === linked);
  const followsCollectionTime = slot && toInput(slot.arrives_at) === scheduled;
  const available = followsCollectionTime ? slot.available_member_ids : [];
  const rotationReady = !weekly || Boolean(row.completed_at) ||
    (rotation.length >= 2 && rotation.includes(Number(assigned)));
  if (row.completed_at && !choices.some((member) => member.id === assigned)) {
    choices.push({ id: assigned, username: members.find((member) => member.id === assigned)?.username ?? `成員 ${assigned}` });
  }

  return (
    <EntryForm {...actions} title={row.id ? "編輯家務" : "指派家務"} canSave={rotationReady}
      encode={() => ({
        title: title.trim(),
        scheduled_at: followsCollectionTime ? slot.arrives_at : toISO(scheduled),
        assigned_member_id: Number(assigned),
        garbage_schedule_id: linked || null,
        rotation_member_ids: row.completed_at ? row.rotation_member_ids : weekly ? rotation : null,
      })}>
      <div className="grid-2">
        <label className="field">
          <span>家務名稱</span>
          <input required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="field">
            <span>受指派成員</span>
          <select required disabled={Boolean(row.completed_at)} value={assigned}
            onChange={(e) => setAssigned(e.target.value)}>
            <option value="">請選擇成員</option>
            {choices.map((member) => (
              <option key={member.id} value={member.id}>
                {member.username}{available.includes(member.id) ? "（可到場）" : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>關聯垃圾車時間（選填）</span>
          <select value={linked} onChange={(e) => {
            const id = Number(e.target.value);
            setLinked(id || "");
            const match = schedules.find((schedule) => schedule.id === id);
            if (match) setScheduled(toInput(match.arrives_at));
          }}>
            <option value="">無</option>
            {schedules.map((schedule) => (
              <option key={schedule.id} value={schedule.id}>
                {taipeiStamp(schedule.arrives_at)}，{schedule.location}
              </option>
            ))}
          </select>
        </label>
        <DateField label="家務時間" value={scheduled} onChange={setScheduled} />
      </div>
      {!row.completed_at && (
        <fieldset>
          <legend>輪值</legend>
          <label className="check">
            <input type="checkbox" checked={weekly} onChange={(e) => {
              setWeekly(e.target.checked);
              if (e.target.checked && rotation.length === 0 && assigned) setRotation([Number(assigned)]);
            }} />
            每週輪值
          </label>
          {weekly && (
            <>
              <p className="empty">依勾選順序輪值。請選至少兩人，並包含這次的受指派者。</p>
              {choices.map((member) => (
                <label key={member.id} className="check">
                  <input type="checkbox" checked={rotation.includes(member.id)} onChange={(e) => {
                    const checked = e.target.checked;
                    setRotation((list) => checked ? [...list, member.id] : list.filter((id) => id !== member.id));
                  }} />
                  {member.username}
                </label>
              ))}
              {rotation.length > 0 && (
                <p className="row-meta">
                  輪值順序：{rotation.map((id) => choices.find((member) => member.id === id)?.username).join(" → ")}
                </p>
              )}
              <p className="empty">完成這次家務後，系統會建立下一次家務。</p>
            </>
          )}
        </fieldset>
      )}
    </EntryForm>
  );
}

export default function Household() {
  const { groupId, group, me, inbox } = useOutletContext();
  const base = `/groups/${groupId}`;
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [changingAssignment, setChangingAssignment] = useState(false);
  const [confirming, setConfirming] = useState(null);
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const [today, setToday] = useState(() => taipeiDate());
  const date = params.get("date");
  const day = date && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(midnight(date)) &&
    eventDay(midnight(date)) === date ? date : today;
  const all = params.get("view") === "all";
  const editor = useRef(null);
  const timeline = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setToday(taipeiDate()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (editing) editor.current?.scrollIntoView({ block: "nearest" });
  }, [editing]);

  useEffect(() => {
    if (location.state?.focusTruck) {
      timeline.current?.querySelector(".uncovered")?.scrollIntoView({ block: "center" });
    }
  }, [location.key, location.state]);

  function selectDay(value, focusTruck = false) {
    setParams(value === today ? {} : { date: value }, { replace: true, state: { focusTruck } });
  }

  const active = group.members.some((member) => member.id === me && member.status === "active");

  const load = useCallback(async () => {
    const keys = Object.keys(empty);
    const rows = await Promise.all(keys.map((key) => api(`${base}/${key}`)));
    return Object.fromEntries(keys.map((key, index) => [key, rows[index]]));
  }, [base]);

  // inbox 每次經 SSE 更新都會換新物件：其他室友改了空檔或車班時，這頁跟著重新載入。
  useEffect(() => {
    let disposed = false;
    load().then((rows) => {
      if (!disposed) setData(rows);
    }).catch((err) => {
      if (!disposed) setError(err.message);
    });
    return () => { disposed = true; };
  }, [load, inbox]);

  async function mutate(path, method, body) {
    setError("");
    try {
      await api(`${base}/${path}`, { method, body });
      setEditing(null);
      setData(await load());
      return true;
    } catch (err) {
      setError(err.message);
      if (err.status === 409) await load().then(setData).catch(() => {});
    }
  }

  function edit(kind, row = {}) {
    setError("");
    setEditing({ kind, row });
  }

  function form(kind, Component, props = {}) {
    if (editing?.kind !== kind) return null;
    const { row } = editing;
    return (
      <Component key={row.id ?? row.starts_at ?? row.garbage_schedule_id ?? row.arrives_at ?? row.scheduled_at}
        {...props} row={row} onCancel={() => setEditing(null)}
        onSave={async (body) => {
          const saved = await mutate(row.id ? `${kind}/${row.id}` : kind, row.id ? "PUT" : "POST", body);
          if (saved && !all) selectDay(eventDay(body.starts_at ?? body.arrives_at ?? body.scheduled_at));
        }} />
    );
  }

  function remove(kind, row) {
    setConfirming({
      danger: true, title: "確認刪除", message: "確定刪除這筆資料？",
      action: () => mutate(`${kind}/${row.id}`, "DELETE"),
    });
  }

  function changeAssignment(row, assignment) {
    setConfirming({
      title: assignment ? "取消承接" : "承接倒垃圾",
      message: assignment
        ? "要取消承接，讓其他室友可以安排這個車班嗎？"
        : `確定承接 ${taipeiStamp(row.arrives_at)} 在${row.location}的倒垃圾家務？`,
      action: () => saveAssignment(row, assignment),
    });
  }

  async function saveAssignment(row, assignment) {
    const path = `garbage-schedules/${row.id}/volunteer`;
    setChangingAssignment(true);
    try {
      if (assignment) {
        await mutate(`${path}/${assignment.id}`, "DELETE");
      } else {
        await mutate(path, "POST", { arrives_at: row.arrives_at, location: row.location });
      }
    } finally {
      setChangingAssignment(false);
    }
  }

  if (!data) {
    return (
      <div className="block receipt-book">
        {error ? <p className="notice" role="alert">{error}</p> : <Skeleton label="載入共居行程中" rows={4} />}
      </div>
    );
  }
  const schedules = data["garbage-schedules"];
  const events = householdEvents(data);
  const daily = eventsOn(events, day);
  const defaultTime = `${day}T18:00:00+08:00`;
  const actions = {
    edit, remove, active, changeAssignment, changingAssignment,
    complete: row => mutate(`chores/${row.id}/complete`, "PATCH"),
  };

  return (
    <div className="block receipt-book household">
      <WeekCalendar day={day} today={today} events={events} onSelect={selectDay} />
      <section className="block agenda" ref={timeline}>
        <div className="block-head">
          <h2 className="block-title">{all ? "全部行程" : `${shortDate(day)} 行程`}</h2>
          <button className="quiet" onClick={() => all ? selectDay(day) :
            setParams({ date: day, view: "all" }, { replace: true })}>
            {all ? "回到當日" : "全部行程"}
          </button>
        </div>
        <div className="agenda-actions">
          {active && <button onClick={() => edit("availabilities", { starts_at: defaultTime })}>新增空檔</button>}
          <button onClick={() => edit("garbage-schedules", { arrives_at: defaultTime })}>新增垃圾車時間</button>
          {active && <button onClick={() => edit("chores", { scheduled_at: defaultTime })}>指派家務</button>}
        </div>
        {editing && (
          <div ref={editor}>
            {form("availabilities", AvailabilityForm)}
            {form("garbage-schedules", GarbageForm)}
            {form("chores", ChoreForm, { members: group.members, schedules })}
          </div>
        )}
        <DayTimeline day={all ? null : day} events={all ? events : daily} actions={actions} />
      </section>
      {!all && <AvailabilityGrid day={day} events={daily} members={group.members} />}
      {error && <p className="notice household-error" role="alert">{error}</p>}
      {confirming && (
        <ConfirmDialog danger={confirming.danger} title={confirming.title} onCancel={() => setConfirming(null)}
          onConfirm={() => {
            const { action } = confirming;
            setConfirming(null);
            action();
          }}>
          <p>{confirming.message}</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

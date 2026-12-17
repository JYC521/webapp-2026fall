import { taipeiStamp } from "./format.js";

const DAY = 86400000;
export const eventDay = iso => taipeiStamp(iso).slice(0, 10);
export const clock = iso => taipeiStamp(iso).slice(11);
export const midnight = day => Date.parse(`${day}T00:00:00+08:00`);
export const shiftDay = (day, offset) => eventDay(midnight(day) + offset * DAY);

export function weekDays(day) {
  const weekday = new Date(day + "T00:00:00Z").getUTCDay();
  const monday = shiftDay(day, -((weekday + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => shiftDay(monday, index));
}

// 同一車班同一時間的倒垃圾家務與車班合併，輪值產生的其他日期仍獨立顯示。
export function householdEvents(data) {
  const events = data.availabilities.map(row => ({
    kind: "free", row, start: Date.parse(row.starts_at), end: Date.parse(row.ends_at),
  }));
  const linked = new Map();
  for (const row of data.chores) {
    if (row.garbage_schedule_id != null) {
      linked.set(`${row.garbage_schedule_id}/${Date.parse(row.scheduled_at)}`, row);
    }
  }
  const included = new Set();
  for (const row of data["garbage-schedules"]) {
    const start = Date.parse(row.arrives_at);
    const assignment = linked.get(`${row.id}/${start}`);
    if (assignment) included.add(assignment.id);
    const uncovered = !assignment && !row.is_past && !row.available_member_ids.length;
    events.push({ kind: "truck", row, start, assignment, uncovered });
  }
  for (const row of data.chores) {
    if (!included.has(row.id)) events.push({ kind: "chore", row, start: Date.parse(row.scheduled_at) });
  }
  return events.sort((a, b) => a.start - b.start);
}

export function eventsOn(events, day) {
  const start = midnight(day);
  return events.filter(e => e.start < start + DAY && (e.end != null ? e.end > start : e.start >= start));
}

// 依成員空檔的實際邊界分段，不將部分小時誤標成整點都有空。
export function availabilitySlots(events, day) {
  const start = midnight(day);
  const end = start + DAY;
  const free = events.filter(e => e.kind === "free");
  const bounds = new Set(free.flatMap(e => [Math.max(e.start, start), Math.min(e.end, end)]));
  const times = [...bounds].sort((a, b) => a - b);
  return times.slice(1).map((until, i) => {
    const from = times[i];
    const ids = free.filter(e => e.start <= from && e.end > from).map(e => e.row.member_id);
    return { from: clock(from), until: until === end ? "24:00" : clock(until), ids: new Set(ids) };
  });
}

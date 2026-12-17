import test from "node:test";
import assert from "node:assert/strict";
import { availabilitySlots, eventsOn, householdEvents, shiftDay, weekDays } from "../src/lib/household.js";

test("台北週曆從週一開始，跨年和閏日切換", () => {
  assert.deepEqual(weekDays("2027-01-03"), [
    "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31",
    "2027-01-01", "2027-01-02", "2027-01-03",
  ]);
  assert.equal(shiftDay("2024-03-01", -1), "2024-02-29");
});

test("空檔跨午夜分段，結束時間不計入下一時段", () => {
  const events = householdEvents({
    availabilities: [
      { member_id: 1, starts_at: "2026-12-31T15:15Z", ends_at: "2026-12-31T16:30Z" },
      { member_id: 2, starts_at: "2026-12-31T23:30+08:00", ends_at: "2027-01-01T00:00+08:00" },
      { member_id: 1, starts_at: "2027-01-01T00:15+08:00", ends_at: "2027-01-01T00:45+08:00" },
    ],
    chores: [], "garbage-schedules": [],
  });
  const slots = day => availabilitySlots(eventsOn(events, day), day).map(s => [s.from, s.until, [...s.ids]]);
  assert.deepEqual(slots("2026-12-31"), [["23:15", "23:30", [1]], ["23:30", "24:00", [1, 2]]]);
  assert.deepEqual(slots("2027-01-01"), [
    ["00:00", "00:15", [1]], ["00:15", "00:30", [1]], ["00:30", "00:45", [1]],
  ]);
  assert.deepEqual(slots("2027-01-02"), []);
});

test("只有相同車班和時間的家務會合併，沒人有空的未來車班才標紅", () => {
  const truck = { id: 1, arrives_at: "2026-12-31T16:00Z", available_member_ids: [], is_past: false };
  const events = householdEvents({
    availabilities: [],
    "garbage-schedules": [truck, { ...truck, id: 2 }, { ...truck, id: 3, is_past: true },
      { ...truck, id: 4, available_member_ids: [5] }],
    chores: [
      { id: 11, garbage_schedule_id: 1, scheduled_at: "2027-01-01T00:00+08:00" },
      { id: 12, garbage_schedule_id: 1, scheduled_at: "2027-01-08T00:00+08:00" },
    ],
  });
  assert.equal(events.length, 5);
  assert.equal(events[0].assignment.id, 11);
  assert.deepEqual(events.filter(e => e.uncovered).map(e => e.row.id), [2]);
  assert.equal(eventsOn(events, "2026-12-31").length, 0);
  assert.equal(eventsOn(events, "2027-01-08")[0].row.id, 12);
});

import test from "node:test";
import assert from "node:assert/strict";
import { deskTime } from "../src/lib/deskTime.js";

test("書桌依裝置本地時間切換光線，包含跨日", () => {
  for (const [hour, before, after] of [
    [6, "late", "morning"],
    [10, "morning", "day"],
    [16, "day", "sunset"],
    [18, "sunset", "evening"],
    [24, "evening", "late"],
  ]) {
    const boundary = new Date(2026, 11, 31, hour);
    assert.equal(deskTime(new Date(boundary.getTime() - 1)), before);
    assert.equal(deskTime(boundary), after);
  }
});

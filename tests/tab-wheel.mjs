// SPDX-License-Identifier: MPL-2.0
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = await readFile(new URL("../gecko-chrome/chrome/content/main.mjs", import.meta.url), "utf8");
const stateStart = source.indexOf("  let tabWheelDelta =");
const stateEnd = source.indexOf("  let draggedTabRecord =", stateStart);
const listenerStart = source.indexOf('  sessionStrip.addEventListener(\n    "wheel",');
const listenerEnd = source.indexOf('  window.addEventListener("NavisBindingTabActivated"', listenerStart);
assert.ok(stateStart >= 0 && stateEnd > stateStart);
assert.ok(listenerStart >= 0 && listenerEnd > listenerStart);

function fixture(selected = 3) {
  const ordered = Array.from({ length: 8 }, (_, index) => ({ index }));
  const switches = [];
  let onWheel;
  const context = vm.createContext({
    activeRecord: ordered[selected],
    draggedTabRecord: null,
    orderedSessionRecords: () => ordered,
    records: new Map(ordered.map(record => [record.index, record])),
    selectSession(record, { focusContent }) {
      assert.equal(focusContent, true);
      switches.push(record.index);
      context.activeRecord = record;
    },
    sessionStrip: {
      addEventListener(name, handler, options) {
        assert.equal(name, "wheel");
        assert.equal(options.passive, false);
        onWheel = handler;
      },
    },
  });
  vm.runInContext(source.slice(stateStart, stateEnd) + source.slice(listenerStart, listenerEnd), context);
  return {
    switches,
    wheel(y, timeStamp, { x = 0, ctrlKey = false, overControls = false } = {}) {
      let prevented = false;
      onWheel({
        wheelDeltaX: -x, wheelDeltaY: -y, timeStamp, ctrlKey,
        composedPath: () => overControls ? [{ id: "window-controls" }] : [],
        preventDefault() { prevented = true; },
      });
      return prevented;
    },
  };
}

test("large wheel deltas select the destination directly in either direction", () => {
  const f = fixture();
  assert.equal(f.wheel(360, 1000), true);
  f.wheel(-18, 1050, { x: -240 });
  assert.deepEqual(f.switches, [6, 4]);
});

test("rapid wheel notches each move one tab", () => {
  const f = fixture();
  f.wheel(120, 1000);
  f.wheel(120, 1010);
  f.wheel(120, 1020);
  assert.deepEqual(f.switches, [4, 5, 6]);
});

test("sub-step deltas accumulate and retain their remainder", () => {
  const f = fixture();
  f.wheel(55, 1000);
  assert.deepEqual(f.switches, []);
  f.wheel(95, 1010);
  f.wheel(90, 1020);
  assert.deepEqual(f.switches, [4, 5]);
});

test("partial deltas expire between gestures and on reversal", () => {
  const f = fixture();
  f.wheel(100, 1000);
  f.wheel(30, 1250);
  assert.deepEqual(f.switches, []);
  f.wheel(-120, 1260);
  assert.deepEqual(f.switches, [2]);
});

test("wheel movement stops at each end and leaves modified or window-control input alone", () => {
  const f = fixture();
  f.wheel(2400, 1000);
  f.wheel(120, 1010);
  assert.equal(f.wheel(-120, 1020, { ctrlKey: true }), false);
  assert.equal(f.wheel(-120, 1030, { overControls: true }), false);
  f.wheel(-2400, 1040);
  f.wheel(-120, 1050);
  assert.deepEqual(f.switches, [7, 0]);
});

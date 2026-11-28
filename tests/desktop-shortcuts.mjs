// SPDX-License-Identifier: MPL-2.0
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const markup = await readFile(new URL("../gecko-chrome/chrome/content/main.xhtml", import.meta.url), "utf8");
const source = await readFile(new URL("../gecko-chrome/chrome/content/main.mjs", import.meta.url), "utf8");
const keys = [...markup.matchAll(/<xul:key\s+([^>]+)\/>/g)].map(([, attributes]) =>
  Object.fromEntries([...attributes.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value])),
);

test("browser shortcuts dispatch distinct native commands with exact modifiers", () => {
  for (const [key, modifiers, action] of [
    ["N", "accel", "open-window"], ["N", "accel,shift", "open-private-window"],
    ["W", "accel", "close-tab"], ["W", "accel,shift", "close-window"],
    ["J", "accel", "downloads"], ["D", "accel", "bookmark"],
    ["L", "accel", "focus-address"], ["D", "alt", "focus-address"],
    ["VK_F6", "", "focus-address"],
    ["VK_PAGE_DOWN", "accel", "next-tab"], ["VK_TAB", "accel", "next-tab"],
    ["VK_PAGE_UP", "accel", "previous-tab"], ["VK_TAB", "accel,shift", "previous-tab"],
    ["VK_LEFT", "alt", "back"], ["VK_RIGHT", "alt", "forward"],
    ["VK_F11", "", "fullscreen"], ["H", "accel", "history"],
    ["O", "accel,shift", "bookmarks"], ["B", "accel,shift", "bookmark-bar"],
    ["=", "accel", "zoom-in"], ["+", "accel", "zoom-in"], ["VK_ADD", "accel", "zoom-in"],
    ["-", "accel", "zoom-out"], ["VK_SUBTRACT", "accel", "zoom-out"], ["0", "accel", "zoom-reset"],
  ]) {
    const matches = keys.filter(item => (item.keycode ?? item.key) === key &&
      (item.modifiers ?? "") === modifiers);
    const command = `navis-${action}-command`;
    assert.deepEqual(matches.map(item => item.command), [command], `${modifiers} ${key}`);
    assert.ok(markup.includes(`<xul:command id="${command}" />`), command);
    if (key === "VK_TAB" || key === "VK_F6") {
      assert.equal(matches[0].event, "keydown", "Handle the shortcut before Gecko document focus traversal");
      assert.equal(matches[0].reserved, "true", "Keep these browser actions in the chrome process");
    }
  }
});

test("native commands reuse the window, tab and page actions", () => {
  const start = source.indexOf("  const focusAddressForShortcut =");
  const end = source.indexOf('  window.addEventListener("keydown",', start);
  assert.ok(start >= 0 && end > start);
  const calls = [], handlers = new Map();
  const session = { zoomPage: action => calls.push(["zoom", action]) };
  const record = { session };
  const later = {};
  const context = vm.createContext({
    activeRecord: record,
    orderedSessionRecords: () => [record, later],
    selectSession: item => calls.push(["select", item]),
    address: { focus: () => calls.push("focus"), select: () => calls.push("address") },
    openBrowserWindow: mode => calls.push(["open", mode]),
    window: { close: () => calls.push("window") },
    closeSession: item => calls.push(["close", item]),
    loadProductPage: page => calls.push(["page", page]),
    beginCurrentBookmark: () => calls.push("bookmark"),
    document: {
      getElementById(id) {
        return { addEventListener(type, callback) {
          assert.equal(type, "command");
          assert.ok(!handlers.has(id));
          handlers.set(id, callback);
        } };
      },
    },
  });
  vm.runInContext(source.slice(start, end), context);
  for (const action of ["open-window", "open-private-window", "close-tab", "close-window",
    "focus-address", "downloads", "bookmark", "next-tab", "previous-tab", "zoom-reset"]) {
    handlers.get(`navis-${action}-command`)();
  }
  assert.deepEqual(calls, [
    ["open", false], ["open", true], ["close", record], "window", "focus", "address",
    ["page", "navis://downloads/"], "bookmark", ["select", later], ["select", later], ["zoom", "reset"],
  ]);
  const keydown = source.slice(end, source.indexOf("  const renderBrowserFullscreen", end));
  assert.doesNotMatch(keydown, /event\.key === "(?:F6|F11|ArrowLeft|ArrowRight)"|key === "(?:w|l|tab)"/);
});

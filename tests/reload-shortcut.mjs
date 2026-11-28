// SPDX-License-Identifier: MPL-2.0
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = await readFile(new URL("../gecko-chrome/chrome/content/main.mjs", import.meta.url), "utf8");
const markup = await readFile(new URL("../gecko-chrome/chrome/content/main.xhtml", import.meta.url), "utf8");
const normal = "navis-reload-command";
const bypass = "navis-reload-bypass-cache-command";

test("desktop refresh chords resolve to the native reload commands", () => {
  const keys = [...markup.matchAll(/<xul:key\s+([^>]+)\/>/g)].map(([, attributes]) =>
    Object.fromEntries([...attributes.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value])),
  );
  for (const [key, modifiers, command] of [
    ["VK_F5", "", normal],
    ["R", "accel", normal],
    ["VK_F5", "accel", bypass],
    ["VK_F5", "shift", bypass],
    ["R", "accel,shift", bypass],
  ]) {
    const matches = keys.filter(item =>
      (item.keycode ?? item.key) === key && (item.modifiers ?? "") === modifiers,
    );
    assert.deepEqual(matches.map(item => item.command), [command], `${modifiers} ${key}`);
    assert.ok(markup.includes(`<xul:command id="${command}" />`));
  }
});

test("native commands reload the selected Session with the requested cache behavior", () => {
  const start = source.indexOf(`  document.getElementById("${normal}")`);
  const end = source.indexOf("  for (const { element, toolId } of developerToolsShortcutBindings)", start);
  assert.ok(start >= 0 && end > start, "Reload must be routed through XUL command handlers");
  const calls = [], handlers = new Map();
  const context = vm.createContext({
    activeRecord: null,
    document: {
      getElementById(id) {
        return { addEventListener(type, handler) {
          assert.equal(type, "command");
          assert.ok(!handlers.has(id));
          handlers.set(id, handler);
        } };
      },
    },
  });
  vm.runInContext(source.slice(start, end), context);
  const selectSession = name => {
    context.activeRecord = { session: {
      state: { loading: true },
      reload: ({ bypassCache = false } = {}) => calls.push([name, bypassCache]),
      stop: () => assert.fail("A refresh shortcut stopped the load"),
    } };
  };
  handlers.get(normal)();
  handlers.get(bypass)();
  selectSession("first");
  handlers.get(normal)();
  selectSession("second");
  handlers.get(bypass)();
  assert.deepEqual(calls, [["first", false], ["second", true]]);
  const keydown = source.slice(source.indexOf('  window.addEventListener("keydown", (event) => {'));
  assert.doesNotMatch(keydown, /key === "(?:r|F5)"/, "Each refresh chord must dispatch once");
});

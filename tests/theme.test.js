import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { test } from "node:test";
import { transform } from "esbuild";

const { code } = await transform(fs.readFileSync("js/theme.js", "utf8"), {
  loader: "js",
  minify: true
});

function run({ saved = null, dark = false, failWrite = false } = {}) {
  const savedValues = new Map(saved ? [["site-theme", saved]] : []);
  const moon = { hidden: false };
  const sun = { hidden: true };
  const button = {
    dataset: { labelDark: "Dark", labelLight: "Light", saveError: "Cannot save" },
    hidden: true,
    setAttribute(name, value) { this[name] = value; },
    querySelector(selector) { return selector === "[data-theme-moon]" ? moon : sun; },
    addEventListener(_name, listener) { this.click = listener; }
  };
  const color = { setAttribute(_name, value) { this.value = value; } };
  const root = { dataset: {} };
  let ready;
  const document = {
    documentElement: root,
    querySelector(selector) { return selector === "[data-theme-toggle]" ? button : color; },
    addEventListener(_name, listener) { ready = listener; }
  };
  const system = {
    matches: dark,
    addEventListener(_name, listener) { this.change = listener; }
  };
  const messages = [];
  const window = {
    matchMedia() { return system; },
    addEventListener(_name, listener) { this.storage = listener; },
    alert(message) { messages.push(message); }
  };
  const localStorage = {
    getItem(key) { return savedValues.get(key) ?? null; },
    setItem(key, value) {
      if (failWrite) throw new Error("storage blocked");
      savedValues.set(key, value);
    }
  };
  vm.runInNewContext(code, { document, window, localStorage, console: { error() {} } });
  ready();
  return { root, button, color, system, window, savedValues, messages };
}

test("theme follows the system until a visitor chooses and then persists", () => {
  const state = run({ dark: true });
  assert.equal(state.root.dataset.theme, "dark");
  assert.equal(state.button["aria-label"], "Light");
  assert.equal(state.color.value, "#14191f");
  state.system.matches = false;
  state.system.change();
  assert.equal(state.root.dataset.theme, "light");
  state.button.click();
  assert.equal(state.root.dataset.theme, "dark");
  assert.equal(state.savedValues.get("site-theme"), "dark");
  state.system.matches = true;
  state.system.change();
  state.system.matches = false;
  state.system.change();
  assert.equal(state.root.dataset.theme, "dark");
  assert.equal(run({ saved: state.savedValues.get("site-theme") }).root.dataset.theme, "dark");
  state.window.storage({ key: "site-theme", newValue: "light" });
  assert.equal(state.root.dataset.theme, "light");
});

test("theme reports when the preference cannot be saved", () => {
  const state = run({ failWrite: true });
  state.button.click();
  assert.equal(state.root.dataset.theme, "dark");
  assert.deepEqual(state.messages, ["Cannot save"]);
  assert.equal(state.savedValues.has("site-theme"), false);
});

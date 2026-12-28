import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { test } from "node:test";
import { transform } from "esbuild";

const { code: source } = await transform(fs.readFileSync("js/analytics.js", "utf8"), {
  loader: "js",
  minify: true
});

function run(saved, { storageFails = false, href = "https://example.test/" } = {}) {
  const entries = new Map(saved ? [["analytics-consent", JSON.stringify(saved)]] : []);
  const scripts = [];
  const errors = [];
  const cookieWrites = [];
  const listeners = {};
  const location = {
    hostname: "example.test",
    href,
    reloads: 0,
    reload() { this.reloads++; }
  };
  let replacedUrl;
  const actions = ["accepted", "rejected"].map((choice) => ({
    dataset: { cookieChoice: choice },
    addEventListener(_type, callback) { this.click = callback; },
    focus() {}
  }));
  const error = { hidden: true };
  const banner = {
    hidden: true,
    querySelector(selector) { return selector === ".cookie-error" ? error : actions[0]; },
    querySelectorAll() { return actions; }
  };
  const classes = new Set();
  const settings = {
    classList: {
      toggle(name, enabled) { if (enabled) classes.add(name); else classes.delete(name); },
      add(name) { classes.add(name); },
      contains(name) { return classes.has(name); }
    },
    addEventListener(_type, callback) { this.click = callback; }
  };
  const document = {
    currentScript: { dataset: { gaId: "G-TEST" } },
    getElementById() { return banner; },
    querySelectorAll() { return [settings]; },
    createElement() { return {}; },
    head: { appendChild(script) { scripts.push(script); } },
    get cookie() { return "_ga=old; _ga_ABC=old; unrelated=keep"; },
    set cookie(value) { cookieWrites.push(value); }
  };
  const localStorage = {
    getItem(key) { return entries.get(key) ?? null; },
    setItem(key, value) {
      if (storageFails) throw new Error("storage blocked");
      entries.set(key, value);
    }
  };
  const window = {
    location,
    addEventListener(name, callback) { listeners[name] = callback; }
  };
  const history = {
    state: { existing: true },
    replaceState(_state, _title, url) { replacedUrl = url; }
  };
  vm.runInNewContext(source, {
    document, localStorage, window, location, history, URL,
    console: { error: (...args) => errors.push(args) }, Date, JSON
  });
  return {
    actions, banner, error, settings, scripts, cookieWrites, entries, errors, window,
    listeners, location, replacedUrl: () => replacedUrl
  };
}

test("analytics requires consent, remembers rejection and supports withdrawal", () => {
  const fresh = run();
  assert.equal(fresh.banner.hidden, false);
  assert.equal(fresh.scripts.length, 0);
  assert.equal(fresh.settings.classList.contains("has-choice"), false);
  assert.ok(fresh.cookieWrites.some((value) => value.startsWith("_ga=")));
  assert.ok(fresh.cookieWrites.every((value) => !value.startsWith("unrelated=")));
  fresh.actions[1].click();
  assert.equal(fresh.scripts.length, 0);
  assert.equal(fresh.settings.classList.contains("has-choice"), true);
  assert.equal(JSON.parse(fresh.entries.get("analytics-consent")).choice, "rejected");
  fresh.settings.click();
  assert.equal(fresh.banner.hidden, false);
  fresh.actions[0].click();
  assert.equal(fresh.scripts.length, 1);
  assert.equal(fresh.scripts[0].src, "https://www.googletagmanager.com/gtag/js?id=G-TEST");
  assert.equal(fresh.window["ga-disable-G-TEST"], false);
  const config = fresh.window.dataLayer.find((entry) => entry[0] === "config");
  assert.equal(config[1], "G-TEST");
  assert.equal(config[2].allow_google_signals, false);
  assert.equal(config[2].allow_ad_personalization_signals, false);
  assert.equal(JSON.parse(fresh.entries.get("analytics-consent")).choice, "accepted");

  const firstAcceptance = run();
  firstAcceptance.actions[0].click();
  assert.equal(firstAcceptance.settings.classList.contains("has-choice"), true);

  const accepted = run({ choice: "accepted", expires: Date.now() + 100000 });
  assert.equal(accepted.scripts.length, 1);
  assert.equal(accepted.settings.classList.contains("has-choice"), true);
  const savedConfig = accepted.window.dataLayer.find((entry) => entry[0] === "config");
  assert.equal(savedConfig[2].allow_google_signals, false);
  assert.equal(savedConfig[2].allow_ad_personalization_signals, false);
  accepted.actions[1].click();
  assert.equal(accepted.window["ga-disable-G-TEST"], true);
  assert.equal(accepted.location.reloads, 1);
  assert.equal(JSON.parse(accepted.entries.get("analytics-consent")).choice, "rejected");

  const rejected = run({ choice: "rejected", expires: Date.now() + 100000 });
  assert.equal(rejected.banner.hidden, true);
  assert.equal(rejected.scripts.length, 0);
  assert.equal(rejected.settings.classList.contains("has-choice"), true);
  const expired = run({ choice: "accepted", expires: Date.now() - 1 });
  assert.equal(expired.banner.hidden, false);
  assert.equal(expired.scripts.length, 0);
  assert.equal(expired.settings.classList.contains("has-choice"), false);
});

test("analytics does not start when consent cannot be saved", () => {
  const state = run(null, { storageFails: true });
  state.actions[0].click();
  assert.equal(state.scripts.length, 0);
  assert.equal(state.banner.hidden, false);
  assert.equal(state.error.hidden, false);
  assert.equal(state.errors.length, 1);
  assert.equal(state.settings.classList.contains("has-choice"), false);
  state.actions[1].click();
  assert.equal(state.settings.classList.contains("has-choice"), false);
  assert.equal(state.banner.hidden, false);
});

test("internal traffic mode persists, tags events and can be disabled by URL", () => {
  const state = run(null, {
    href: "https://example.test/en/?campaign=summer&dtorac_internal=1#contact"
  });
  assert.equal(state.entries.get("dtorac-internal-traffic"), "true");
  assert.equal(state.replacedUrl(), "/en/?campaign=summer#contact");
  assert.equal(state.scripts.length, 0);

  state.actions[0].click();
  const calls = state.window.dataLayer.map((call) => Array.from(call));
  const setIndex = calls.findIndex((call) => call[0] === "set");
  const configIndex = calls.findIndex((call) => call[0] === "config");
  assert.ok(setIndex >= 0 && setIndex < configIndex);
  assert.deepEqual({ ...calls[setIndex][1] }, { traffic_type: "internal" });

  const ordinary = run({ choice: "accepted", expires: Date.now() + 100000 });
  assert.equal(
    ordinary.window.dataLayer.some((call) => call[0] === "set"),
    false
  );

  const disabled = run(
    { choice: "accepted", expires: Date.now() + 100000 },
    { href: "https://example.test/?dtorac_internal=0&keep=yes#top" }
  );
  assert.equal(disabled.entries.get("dtorac-internal-traffic"), "false");
  assert.equal(disabled.replacedUrl(), "/?keep=yes#top");
  assert.equal(
    disabled.window.dataLayer.some((call) => call[0] === "set"),
    false
  );

  disabled.listeners.storage({ key: "dtorac-internal-traffic" });
  assert.equal(disabled.location.reloads, 1);
});

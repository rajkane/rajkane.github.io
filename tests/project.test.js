import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { test } from "node:test";
import { transform } from "esbuild";

const { code: source } = await transform(fs.readFileSync("js/project.js", "utf8"), {
  loader: "js",
  minify: true
});

function element() {
  return {
    className: "",
    children: [],
    attributes: {},
    style: {},
    appendChild(child) { this.children.push(child); return child; },
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener(name, listener) { this.listeners ??= {}; this.listeners[name] = listener; },
    replaceWith(replacement) { this.replacement = replacement; },
    remove() {}
  };
}

test("project code gets an accessible copy button and copies code", async () => {
  const code = { textContent: "const answer = 42;", parentElement: element() };
  code.parentElement.children.push(code);
  const writes = [];
  let ready;
  const document = {
    currentScript: {
      dataset: { copyCode: "Copy code", copied: "Code copied", copyFailed: "Could not copy code" }
    },
    querySelectorAll() { return [{ ...code }]; },
    createElement() { return element(); },
    body: element(),
    addEventListener(_name, listener) { ready = listener; }
  };
  const context = {
    document,
    navigator: { clipboard: { async writeText(text) { writes.push(text); } } },
    window: { isSecureContext: true, setTimeout() {} },
    console: { error() {} }
  };
  vm.runInNewContext(source, context);
  ready();
  const wrapper = code.parentElement.replacement;
  const button = wrapper.children[1];

  assert.equal(button.type, "button");
  assert.equal(button.attributes["aria-label"], "Copy code");
  await button.listeners.click();
  assert.deepEqual(writes, ["const answer = 42;"]);
  assert.equal(button.attributes["aria-label"], "Code copied");
});

test("copy failure is announced instead of showing success", async () => {
  const code = { textContent: "broken copy", parentElement: element() };
  let ready;
  const document = {
    currentScript: {
      dataset: { copyCode: "Copy code", copied: "Code copied", copyFailed: "Could not copy code" }
    },
    querySelectorAll() { return [{ ...code }]; },
    createElement() { return element(); },
    body: element(),
    addEventListener(_name, listener) { ready = listener; }
  };
  const context = {
    document,
    navigator: { clipboard: { async writeText() { throw new Error("denied"); } } },
    window: { isSecureContext: true, setTimeout() {} },
    console: { error() {} }
  };
  vm.runInNewContext(source, context);
  ready();
  const button = code.parentElement.replacement.children[1];

  await button.listeners.click();
  assert.equal(button.attributes["aria-label"], "Could not copy code");
});

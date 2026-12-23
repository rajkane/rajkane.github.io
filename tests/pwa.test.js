import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { test } from "node:test";

test("offline worker precaches site assets, preserves other caches and serves offline pages", async () => {
  const source = fs.readFileSync("templates/service-worker.js", "utf8")
    .replace("__CACHE_NAME__", JSON.stringify("dtorac-offline-new"))
    .replace("__ASSETS__", JSON.stringify(["/", "/en/", "/en/projects/example/"]));
  const handlers = {};
  const saved = new Map([["/en/projects/example/", "cached project"]]);
  const deleted = [];
  let added;
  const cache = {
    async addAll(requests) { added = requests.map((request) => request.url); },
    async match(url) { return saved.get(url); }
  };
  const context = {
    self: {
      location: { origin: "https://example.test" },
      addEventListener(name, callback) { handlers[name] = callback; }
    },
    caches: {
      async open() { return cache; },
      async keys() { return ["dtorac-offline-old", "dtorac-offline-new", "other-cache"]; },
      async delete(key) { deleted.push(key); }
    },
    Request: class { constructor(url) { this.url = url; } },
    URL,
    fetch() { throw new Error("Offline request reached the network"); }
  };
  vm.runInNewContext(source, context);

  let work;
  handlers.install({ waitUntil(promise) { work = promise; } });
  await work;
  assert.deepEqual(Array.from(added), ["/", "/en/", "/en/projects/example/"]);

  handlers.activate({ waitUntil(promise) { work = promise; } });
  await work;
  assert.deepEqual(deleted, ["dtorac-offline-old"]);

  let response;
  handlers.fetch({
    request: { method: "GET", url: "https://example.test/en/projects/example/index.html?source=test" },
    respondWith(promise) { response = promise; }
  });
  assert.equal(await response, "cached project");
  response = undefined;
  handlers.fetch({
    request: { method: "GET", url: "https://www.google-analytics.com/g/collect" },
    respondWith(promise) { response = promise; }
  });
  assert.equal(response, undefined);
});

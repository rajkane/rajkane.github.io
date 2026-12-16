import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import * as yaml from "js-yaml";

test("home and project pages allow Google Analytics without inline scripts", (t) => {
  const root = process.cwd();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "site-csp-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const name of ["content", "scripts", "templates", "css", "js", "CNAME"]) {
    fs.cpSync(path.join(root, name), path.join(dir, name), { recursive: true });
  }
  fs.symlinkSync(path.join(root, "node_modules"), path.join(dir, "node_modules"));
  const settingsPath = path.join(dir, "content/settings.yml");
  const settings = yaml.load(fs.readFileSync(settingsPath, "utf8"));
  settings.i18n.en.menu_close = 'Close "menu" & exit';
  fs.writeFileSync(settingsPath, yaml.dump(settings));

  const result = spawnSync(process.execPath, ["scripts/build.js"], { cwd: dir, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  for (const lang of ["sk", "en"]) {
    for (const page of [`${lang}/index.html`, `${lang}/${lang === "sk" ? "projekty" : "projects"}/meteor-station/index.html`]) {
      const html = fs.readFileSync(path.join(dir, "public", page), "utf8");
      const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([\s\S]*?)">/)?.[1];
      assert.ok(policy);
      assert.match(policy, /script-src 'self' https:\/\/www\.googletagmanager\.com;/);
      assert.match(policy, /connect-src 'self' https:\/\/www\.googletagmanager\.com https:\/\/\*\.google-analytics\.com https:\/\/\*\.google\.com;/);
      assert.doesNotMatch(policy.match(/script-src [^;]+;/)[0], /'unsafe-inline'/);
      assert.ok(html.indexOf("Content-Security-Policy") < html.indexOf("<script"));
      assert.doesNotMatch(html, /<script(?:\s[^>]*)?>\s*[^<\s]/);
      assert.ok(html.includes('src="/js/analytics.js" data-ga-id="'));
    }
  }
  const enHome = fs.readFileSync(path.join(dir, "public/en/index.html"), "utf8");
  assert.ok(enHome.includes('data-menu-close="Close &quot;menu&quot; &amp; exit"'));
});

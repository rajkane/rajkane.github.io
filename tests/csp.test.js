import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import * as yaml from "js-yaml";

test("home and project pages allow Google Analytics without inline executable scripts", (t) => {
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
    for (const page of [
      `${lang}/index.html`,
      `${lang}/${lang === "sk" ? "projekty" : "projects"}/meteor-station/index.html`,
      lang === "sk" ? "sk/ochrana-sukromia/index.html" : "en/privacy/index.html"
    ]) {
      const html = fs.readFileSync(path.join(dir, "public", page), "utf8");
      const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([\s\S]*?)">/)?.[1];
      assert.ok(policy);
      assert.match(policy, /script-src 'self' https:\/\/www\.googletagmanager\.com;/);
      assert.match(policy, /connect-src 'self' https:\/\/www\.googletagmanager\.com https:\/\/\*\.google-analytics\.com https:\/\/\*\.google\.com;/);
      assert.doesNotMatch(policy.match(/script-src [^;]+;/)[0], /'unsafe-inline'/);
      assert.ok(html.indexOf("Content-Security-Policy") < html.indexOf("<script"));
      const executableScripts = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "");
      assert.doesNotMatch(executableScripts, /<script(?:\s[^>]*)?>\s*[^<\s]/);
      assert.doesNotMatch(html, /<script[^>]+src="https:\/\/www\.googletagmanager\.com/);
      assert.ok(html.includes('src="/js/analytics.js" data-ga-id="'));
      assert.ok(html.includes('data-cookie-choice="accepted"'));
      assert.ok(html.includes('data-cookie-choice="rejected"'));
      assert.match(html, /<script src="\/js\/theme\.js"><\/script>/);
      assert.match(html, /data-theme-toggle/);
      assert.ok(html.includes(`href="${lang === "sk" ? "/sk/ochrana-sukromia/" : "/en/privacy/"}"`));
      const settingsLabel = lang === "sk" ? "Nastavenia cookies" : "Cookie settings";
      assert.ok(html.includes(`data-cookie-settings aria-label="${settingsLabel}" title="${settingsLabel}"`));
      assert.ok(html.includes('<span class="cookie-settings-icon" aria-hidden="true">🍪</span>'));
      if (!page.includes("sukromia") && !page.includes("privacy")) {
        const footer = html.match(/<footer>[\s\S]*?<\/footer>/)?.[0];
        assert.ok(footer?.includes(`href="${lang === "sk" ? "/sk/ochrana-sukromia/" : "/en/privacy/"}"`));
      }
      if (page.includes("projekty") || page.includes("projects")) {
        const copyLabel = lang === "sk" ? "Kopírovať kód" : "Copy code";
        assert.ok(html.includes('src="/js/project.js"'));
        assert.ok(html.includes(`data-copy-code="${copyLabel}"`));
        assert.ok(html.includes('class="project-navigation"'));
        assert.ok(html.includes(`href="#top">${lang === "sk" ? "Späť na začiatok" : "Back to top"} ↑</a>`));
        assert.equal(
          html.match(new RegExp(`#projekty">← ${lang === "sk" ? "Späť na prehľad" : "Back to overview"}`, "g"))?.length,
          2
        );
      }
    }
  }
  const enHome = fs.readFileSync(path.join(dir, "public/en/index.html"), "utf8");
  assert.ok(enHome.includes('data-menu-close="Close &quot;menu&quot; &amp; exit"'));
  for (const [lang, accept, reject, wording] of [
    ["sk", "Prijať", "Odmietnuť", "S tvojím súhlasom používam cookies Google Analytics"],
    ["en", "Accept", "Reject", "I use Google Analytics cookies to understand site traffic, only with your consent."]
  ]) {
    const html = fs.readFileSync(path.join(dir, "public", lang, "index.html"), "utf8");
    assert.ok(html.includes(wording));
    assert.ok(html.includes(`data-cookie-choice="accepted">${accept}</button>`));
    assert.ok(html.includes(`data-cookie-choice="rejected">${reject}</button>`));
  }
  const notFound = fs.readFileSync(path.join(dir, "public/404.html"), "utf8");
  assert.match(notFound, /Lost in space/);
  assert.ok(notFound.includes('href="/sk/"') && notFound.includes('href="/en/"'));
  assert.doesNotMatch(notFound, /googletagmanager|analytics\.js/);
  for (const page of ["sk/ochrana-sukromia/index.html", "en/privacy/index.html"]) {
    const html = fs.readFileSync(path.join(dir, "public", page), "utf8");
    const expectedDescription = page.startsWith("sk/")
      ? "Informácie o ochrane súkromia, spracúvaní údajov a používaní cookies na tomto webe."
      : "Information about privacy, data processing, and the use of cookies on this website.";
    assert.ok(html.includes(`<meta name="description" content="${expectedDescription}">`));
    assert.match(html, /<meta name="robots" content="noindex">/);
    assert.match(html, /mailto:/);
    assert.match(html, /GitHub Pages/);
    assert.match(html, /Google Analytics/);
    assert.match(html, /14 (?:mesiacov|months)/);
    assert.match(html, /https:\/\/business\.safety\.google\/adsdatatransfers\//);
    assert.match(html, /https:\/\/docs\.github\.com\/en\/site-policy\/privacy-policies\/github-data-protection-agreement/);
    assert.match(html, /(?:23\. decembra|23 December) 2026/);
    assert.match(html, /localStorage/);
    for (const section of ["controller", "hosting", "analytics", "consent", "recipients", "rights"]) {
      assert.ok(html.includes(`href="#${section}"`));
      assert.ok(html.includes(`id="${section}"`));
    }
    assert.match(html, /https:\/\/developers\.google\.com\/analytics\/devguides\/collection\/ga4\/cookies/);
    assert.doesNotMatch(html, /Návrh pred zverejnením|Draft before publication/);
    assert.match(html, /data-cookie-settings/);
    assert.match(html, /hreflang="sk" href="https:\/\/dtorac\.dev\/sk\/ochrana-sukromia\/"/);
    assert.match(html, /hreflang="en" href="https:\/\/dtorac\.dev\/en\/privacy\/"/);
  }
});

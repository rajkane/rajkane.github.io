import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { test } from "node:test";
import * as yaml from "js-yaml";
import sharp from "sharp";

test("localized project URLs preserve existing paths and reject invalid or duplicate slugs", async (t) => {
  const root = process.cwd();
  const config = yaml.load(fs.readFileSync(path.join(root, ".pages.yml"), "utf8"));
  const settingsFields = config.content.find((item) => item.name === "settings").fields;
  const faviconField = settingsFields.find((item) => item.name === "favicon");
  assert.equal(faviconField.type, "image");
  assert.equal(faviconField.required, undefined);
  assert.ok(settingsFields.findIndex((item) => item.name === "favicon") <
    settingsFields.findIndex((item) => item.name === "default_lang"));
  const fields = config.content.find((item) => item.name === "projects").fields;
  assert.deepEqual(fields.slice(0, 4).map((field) => field.name), [
    "title_sk", "slug_sk", "title_en", "slug_en"
  ]);
  for (const name of ["slug_sk", "slug_en"]) {
    const field = fields.find((item) => item.name === name);
    assert.equal(field.type, "string");
    const pattern = new RegExp(field.pattern.regex);
    assert.ok(pattern.test("") && pattern.test("new-project-2"));
    assert.ok(!pattern.test("../project") && !pattern.test("Nový projekt"));
  }

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "project-urls-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const name of ["content", "scripts", "templates", "css", "js", "CNAME"]) {
    fs.cpSync(path.join(root, name), path.join(dir, name), { recursive: true });
  }
  fs.symlinkSync(path.join(root, "node_modules"), path.join(dir, "node_modules"));
  const settingsPath = path.join(dir, "content/settings.yml");
  const settings = yaml.load(fs.readFileSync(settingsPath, "utf8"));
  settings.default_lang = "en";
  settings.favicon = "";
  settings.i18n.en.page_description = 'English "description" & more';
  settings.i18n.sk.page_description = 'Slovenský "popis" & viac';
  fs.writeFileSync(settingsPath, yaml.dump(settings));
  const projectsDir = path.join(dir, "content/projects");
  const projectFile = path.join(projectsDir, "localized-project.md");
  const writeProject = (file, meta) => fs.writeFileSync(file, `---\n${yaml.dump(meta)}---\n`);
  writeProject(projectFile, {
    title_sk: "Nový projekt",
    title_en: "New project",
    slug_sk: "novy-projekt",
    slug_en: "new-project",
    body_sk: "Slovenský obsah",
    body_en: "English content"
  });
  writeProject(path.join(projectsDir, "existing-project.md"), {
    title_sk: "Existujúci projekt",
    title_en: "Existing project"
  });
  writeProject(path.join(projectsDir, "partial-slug.md"), {
    title_sk: "Ďalší projekt",
    title_en: "Another project",
    slug_en: "another-project"
  });

  const legacyDir = path.join(projectsDir, "localized-directory");
  fs.mkdirSync(path.join(legacyDir, "images"), { recursive: true });
  fs.writeFileSync(path.join(legacyDir, "project.yml"), yaml.dump({
    title_sk: "Adresár",
    title_en: "Directory",
    slug_sk: "adresar",
    slug_en: "directory"
  }));
  fs.writeFileSync(path.join(legacyDir, "images/example.png"), "legacy");
  const build = () => spawnSync(process.execPath, ["scripts/build.js"], { cwd: dir, encoding: "utf8" });
  const result = build();
  assert.equal(result.status, 0, result.stderr);

  const skUrl = "https://dtorac.dev/sk/projekty/novy-projekt/";
  const enUrl = "https://dtorac.dev/en/projects/new-project/";
  const faviconPages = [
    "index.html",
    "sk/index.html",
    "en/index.html",
    "sk/projekty/novy-projekt/index.html",
    "en/projects/new-project/index.html",
    "sk/ochrana-sukromia/index.html",
    "en/privacy/index.html",
    "404.html"
  ];
  const rootHtml = fs.readFileSync(path.join(dir, "public/index.html"), "utf8");
  assert.match(rootHtml, /<html lang="en">/);
  assert.match(rootHtml, /http-equiv="refresh" content="0; url=\/en\/"/);
  assert.match(rootHtml, /rel="canonical" href="https:\/\/dtorac\.dev\/en\/"/);
  assert.ok(rootHtml.includes('<meta name="description" content="English &quot;description&quot; &amp; more">'));
  for (const page of faviconPages) {
    assert.doesNotMatch(fs.readFileSync(path.join(dir, "public", page), "utf8"), /rel="icon"/);
  }
  const noIconManifest = JSON.parse(fs.readFileSync(path.join(dir, "public/manifest.webmanifest"), "utf8"));
  assert.deepEqual(noIconManifest.icons, []);
  for (const [lang, projectPath, slug, canonical] of [
    ["sk", "projekty", "novy-projekt", skUrl],
    ["en", "projects", "new-project", enUrl]
  ]) {
    const home = fs.readFileSync(path.join(dir, "public", lang, "index.html"), "utf8");
    const html = fs.readFileSync(path.join(dir, "public", lang, projectPath, slug, "index.html"), "utf8");
    assert.ok(home.includes(`href="/${lang}/${projectPath}/${slug}/"`));
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`));
    assert.ok(html.includes(`hreflang="sk" href="${skUrl}"`));
    assert.ok(html.includes(`hreflang="en" href="${enUrl}"`));
    assert.ok(html.includes(`hreflang="x-default" href="${enUrl}"`));
    assert.ok(home.includes('hreflang="x-default" href="https://dtorac.dev/en/"'));
    assert.ok(html.includes(`href="${lang === "sk" ? enUrl : skUrl}"`));
    assert.ok(fs.existsSync(path.join(dir, "public", lang, projectPath, "existing-project/index.html")));
    assert.ok(fs.existsSync(path.join(dir, "public", lang, projectPath, lang === "sk" ? "partial-slug" : "another-project", "index.html")));
    assert.equal(fs.readFileSync(path.join(dir, "public", lang, projectPath, lang === "sk" ? "adresar" : "directory", "images/example.png"), "utf8"), "legacy");
  }
  const sitemap = fs.readFileSync(path.join(dir, "public/sitemap.xml"), "utf8");
  assert.ok(sitemap.includes(`<loc>${skUrl}</loc>`) && sitemap.includes(`<loc>${enUrl}</loc>`));
  assert.ok(!sitemap.includes("/projects/localized-project/"));

  settings.favicon = "/images/meteor_radar_dashboard.png";
  fs.writeFileSync(settingsPath, yaml.dump(settings));
  const faviconResult = build();
  assert.equal(faviconResult.status, 0, faviconResult.stderr);
  const faviconLink = '<link rel="icon" href="/images/meteor_radar_dashboard.png">';
  for (const page of faviconPages) {
    assert.ok(fs.readFileSync(path.join(dir, "public", page), "utf8").includes(faviconLink), page);
  }
  assert.ok(fs.existsSync(path.join(dir, "public/images/meteor_radar_dashboard.png")));
  const originalIcon = fs.readFileSync(path.join(dir, "content/uploads/meteor_radar_dashboard.png"));
  assert.deepEqual(fs.readFileSync(path.join(dir, "public/images/meteor_radar_dashboard.png")), originalIcon);
  const iconHash = createHash("sha256").update(originalIcon).digest("hex").slice(0, 20);
  assert.equal(fs.existsSync(path.join(dir, `public/images/_optimized/${iconHash}.webp`)), false);
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "public/manifest.webmanifest"), "utf8"));
  assert.equal(manifest.start_url, "/en/");
  assert.deepEqual(manifest.icons.map((icon) => icon.sizes), ["192x192", "512x512"]);
  for (const icon of manifest.icons) {
    const metadata = await sharp(path.join(dir, "public", icon.src)).metadata();
    assert.equal(metadata.format, "png");
    assert.equal(`${metadata.width}x${metadata.height}`, icon.sizes);
    assert.equal(metadata.hasAlpha, false);
  }
  const projectHtml = fs.readFileSync(path.join(dir, "public/en/projects/new-project/index.html"), "utf8");
  assert.match(projectHtml, /rel="apple-touch-icon" href="\/images\/pwa\/icon-180-/);
  assert.match(projectHtml, /rel="manifest" href="\/manifest.webmanifest"/);
  const worker = fs.readFileSync(path.join(dir, "public/service-worker.js"), "utf8");
  const cachedUrls = JSON.parse(worker.match(/const ASSETS = (.*);/)[1]);
  for (const url of ["/", "/en/", "/sk/", "/en/projects/new-project/", "/sk/ochrana-sukromia/", "/manifest.webmanifest", ...manifest.icons.map((icon) => icon.src)]) {
    assert.ok(cachedUrls.includes(url), url);
  }
  assert.ok(cachedUrls.every((url) => !url.includes("googletagmanager") && !url.includes("analytics-consent")));

  settings.default_lang = "sk";
  fs.writeFileSync(settingsPath, yaml.dump(settings));
  const slovakResult = build();
  assert.equal(slovakResult.status, 0, slovakResult.stderr);
  const slovakRoot = fs.readFileSync(path.join(dir, "public/index.html"), "utf8");
  assert.match(slovakRoot, /<html lang="sk">/);
  assert.match(slovakRoot, /http-equiv="refresh" content="0; url=\/sk\/"/);
  assert.match(slovakRoot, /rel="canonical" href="https:\/\/dtorac\.dev\/sk\/"/);
  assert.ok(slovakRoot.includes('<meta name="description" content="Slovenský &quot;popis&quot; &amp; viac">'));
  const slovakHome = fs.readFileSync(path.join(dir, "public/en/index.html"), "utf8");
  const slovakProject = fs.readFileSync(path.join(dir, "public/en/projects/new-project/index.html"), "utf8");
  assert.ok(slovakHome.includes('hreflang="x-default" href="https://dtorac.dev/sk/"'));
  assert.ok(slovakProject.includes(`hreflang="x-default" href="${skUrl}"`));

  settings.default_lang = "de";
  fs.writeFileSync(settingsPath, yaml.dump(settings));
  const invalidLanguage = build();
  assert.notEqual(invalidLanguage.status, 0);
  assert.match(invalidLanguage.stderr, /Invalid default_lang/);
  settings.default_lang = "en";
  fs.writeFileSync(settingsPath, yaml.dump(settings));

  const duplicate = path.join(projectsDir, "duplicate.md");
  writeProject(duplicate, { title_sk: "Iný", title_en: "Other", slug_en: "new-project" });
  const duplicateResult = build();
  assert.notEqual(duplicateResult.status, 0);
  assert.match(duplicateResult.stderr, /Duplicate en project URL "new-project"/);

  writeProject(duplicate, { title_sk: "Iný", title_en: "Other", slug_en: "../escape" });
  const invalidResult = build();
  assert.notEqual(invalidResult.status, 0);
  assert.match(invalidResult.stderr, /Invalid slug_en/);
});

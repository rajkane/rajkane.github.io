import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import * as yaml from "js-yaml";

test("localized project URLs preserve existing paths and reject invalid or duplicate slugs", (t) => {
  const root = process.cwd();
  const config = yaml.load(fs.readFileSync(path.join(root, ".pages.yml"), "utf8"));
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
    assert.ok(html.includes(`hreflang="x-default" href="${skUrl}"`));
    assert.ok(html.includes(`href="${lang === "sk" ? enUrl : skUrl}"`));
    assert.ok(fs.existsSync(path.join(dir, "public", lang, projectPath, "existing-project/index.html")));
    assert.ok(fs.existsSync(path.join(dir, "public", lang, projectPath, lang === "sk" ? "partial-slug" : "another-project", "index.html")));
    assert.equal(fs.readFileSync(path.join(dir, "public", lang, projectPath, lang === "sk" ? "adresar" : "directory", "images/example.png"), "utf8"), "legacy");
  }
  const sitemap = fs.readFileSync(path.join(dir, "public/sitemap.xml"), "utf8");
  assert.ok(sitemap.includes(`<loc>${skUrl}</loc>`) && sitemap.includes(`<loc>${enUrl}</loc>`));
  assert.ok(!sitemap.includes("/projects/localized-project/"));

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

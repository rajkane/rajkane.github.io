import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import * as yaml from "js-yaml";

const root = process.cwd();

test("CMS projects and uploaded images are published in both languages", (t) => {
  const config = yaml.load(fs.readFileSync(path.join(root, ".pages.yml"), "utf8"));
  const projects = config.content.find((item) => item.name === "projects");
  const existing = config.content.find((item) => item.name === "meteor_station");

  assert.equal(config.media.input, "content/uploads");
  assert.equal(config.media.output, "/images");
  assert.equal(projects.subfolders, false);
  assert.deepEqual(existing.items.map((item) => item.path), [
    "content/projects/meteor-station/project.yml",
    "content/projects/meteor-station/sk.md",
    "content/projects/meteor-station/en.md"
  ]);
  assert.ok(existing.items.slice(1).every((item) => item.fields[0].name === "body"));

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "site-build-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const name of ["content", "scripts", "templates", "css", "js", "CNAME"]) {
    fs.cpSync(path.join(root, name), path.join(dir, name), { recursive: true });
  }
  fs.symlinkSync(path.join(root, "node_modules"), path.join(dir, "node_modules"));

  const projectDir = path.join(dir, "content/projects/meteor-station");
  const metadataPath = path.join(projectDir, "project.yml");
  const metadata = yaml.load(fs.readFileSync(metadataPath, "utf8"));
  metadata.title_sk = "Upravený názov";
  metadata.title_en = "Updated title";
  fs.writeFileSync(metadataPath, yaml.dump(metadata));
  fs.writeFileSync(path.join(projectDir, "sk.md"), "---\n---\n# Slovenský obsah\n\n![Obrázok](/images/test.png)\n");
  fs.writeFileSync(path.join(projectDir, "en.md"), "# English content\n\n![Image](/images/test.png)\n");
  fs.mkdirSync(path.join(projectDir, "images"));
  fs.writeFileSync(path.join(projectDir, "images/legacy.png"), "legacy");
  fs.mkdirSync(path.join(dir, config.media.input), { recursive: true });
  fs.writeFileSync(path.join(dir, config.media.input, "test.png"), "uploaded");
  fs.writeFileSync(path.join(dir, "content/projects/new-project.md"), [
    "---",
    "title_sk: Nový projekt",
    "title_en: New project",
    'body_sk: "Slovenský text ![Obrázok](/images/test.png)"',
    'body_en: "English text ![Image](/images/test.png)"',
    "---",
    ""
  ].join("\n"));

  const result = spawnSync(process.execPath, ["scripts/build.js"], {
    cwd: dir,
    encoding: "utf8"
  });
  assert.equal(result.status, 0, result.stderr);

  for (const [lang, projectPath, title, text, newText] of [
    ["sk", "projekty", "Upravený názov", "Slovenský obsah", "Slovenský text"],
    ["en", "projects", "Updated title", "English content", "English text"]
  ]) {
    const base = path.join(dir, "public", lang, projectPath);
    const html = fs.readFileSync(path.join(base, "meteor-station/index.html"), "utf8");
    const newHtml = fs.readFileSync(path.join(base, "new-project/index.html"), "utf8");
    assert.ok(html.includes(title));
    assert.ok(html.includes(text));
    assert.ok(html.includes('src="/images/test.png"'));
    assert.ok(!html.includes("<hr>"));
    assert.ok(newHtml.includes(newText));
    assert.ok(newHtml.includes('src="/images/test.png"'));
    assert.equal(fs.readFileSync(path.join(base, "meteor-station/images/legacy.png"), "utf8"), "legacy");
  }
  assert.equal(fs.readFileSync(path.join(dir, "public/images/test.png"), "utf8"), "uploaded");
});

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import * as yaml from "js-yaml";
import sharp from "sharp";

test("CMS social preview is a proportionally resized JPEG and a project fallback", async (t) => {
  const root = process.cwd();
  const config = yaml.load(fs.readFileSync(path.join(root, ".pages.yml"), "utf8"));
  const fields = config.content.find((item) => item.name === "settings").fields;
  const index = fields.findIndex((field) => field.name === "social_image");
  assert.equal(fields[index]?.type, "image");
  assert.equal(fields[index - 1]?.name, "favicon");

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "social-preview-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const name of ["content", "scripts", "templates", "css", "js", "CNAME"]) {
    fs.cpSync(path.join(root, name), path.join(dir, name), { recursive: true });
  }
  fs.symlinkSync(path.join(root, "node_modules"), path.join(dir, "node_modules"));
  const settingsPath = path.join(dir, "content/settings.yml");
  const settings = yaml.load(fs.readFileSync(settingsPath, "utf8"));
  const source = path.join(dir, "content/uploads/social-test.png");
  fs.writeFileSync(path.join(dir, "content/projects/no-preview.md"), `---\n${yaml.dump({
    title_sk: "Bez náhľadu",
    title_en: "No preview",
    body_sk: "Projekt",
    body_en: "Project"
  })}---\n`);
  const build = () => {
    const result = spawnSync(process.execPath, ["scripts/build.js"], { cwd: dir, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
  };
  const read = (file) => fs.readFileSync(path.join(dir, "public", file), "utf8");

  settings.social_image = "/images/social-test.png";
  fs.writeFileSync(settingsPath, yaml.dump(settings));
  for (const [width, height, outputWidth, outputHeight] of [
    [2400, 1260, 1200, 630],
    [1800, 900, 1200, 600],
    [400, 200, 400, 200]
  ]) {
    await sharp({ create: { width, height, channels: 3, background: "#397aac" } }).png().toFile(source);
    const original = fs.readFileSync(source);
    build();
    assert.deepEqual(fs.readFileSync(source), original);
    assert.deepEqual(fs.readFileSync(path.join(dir, "public/images/social-test.png")), original);
    const home = read("sk/index.html");
    const image = home.match(/<meta property="og:image" content="(https:\/\/dtorac\.dev\/images\/_optimized\/social-[a-f0-9]+\.jpg)">/)?.[1];
    assert.ok(image);
    const metadata = await sharp(path.join(dir, "public", new URL(image).pathname)).metadata();
    assert.equal(metadata.format, "jpeg");
    assert.equal(metadata.width, outputWidth);
    assert.equal(metadata.height, outputHeight);
    const rootHtml = read("index.html");
    assert.ok(rootHtml.includes(`<meta property="og:image" content="${image}">`));
    assert.ok(rootHtml.includes(`<meta name="twitter:image" content="${image}">`));
    for (const [lang, projectPath] of [["sk", "projekty"], ["en", "projects"]]) {
      const localizedHome = read(`${lang}/index.html`);
      const fallback = read(`${lang}/${projectPath}/no-preview/index.html`);
      const own = read(`${lang}/${projectPath}/meteor-station/index.html`);
      for (const html of [localizedHome, fallback]) {
        assert.ok(html.includes(`<meta property="og:image" content="${image}">`));
        assert.ok(html.includes(`<meta name="twitter:image" content="${image}">`));
        assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
        assert.ok(html.includes(`<meta property="og:image:alt" content="${settings.site_name}">`));
      }
      assert.match(own, /<meta property="og:image" content="https:\/\/dtorac\.dev\/images\/_optimized\/[a-f0-9]+\.jpg">/);
      assert.ok(!own.includes(`<meta property="og:image" content="${image}">`));
    }
    const worker = read("service-worker.js");
    assert.ok(worker.includes(new URL(image).pathname));
  }

  settings.social_image = "";
  fs.writeFileSync(settingsPath, yaml.dump(settings));
  build();
  for (const file of ["sk/index.html", "en/index.html", "sk/projekty/no-preview/index.html", "en/projects/no-preview/index.html"]) {
    const html = read(file);
    assert.doesNotMatch(html, /property="og:image"/);
    assert.match(html, /<meta name="twitter:card" content="summary">/);
  }
  assert.doesNotMatch(read("index.html"), /property="og:image"/);

  settings.social_image = "/images/missing-preview.png";
  fs.writeFileSync(settingsPath, yaml.dump(settings));
  const missingImage = spawnSync(process.execPath, ["scripts/build.js"], { cwd: dir, encoding: "utf8" });
  assert.notEqual(missingImage.status, 0);
  assert.match(missingImage.stderr, /social preview image could not be found/);
});

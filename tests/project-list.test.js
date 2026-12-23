import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import vm from "node:vm";
import * as yaml from "js-yaml";

test("featured projects, filtering, expansion and footer navigation", (t) => {
  const root = process.cwd();
  const config = yaml.load(fs.readFileSync(path.join(root, ".pages.yml"), "utf8"));
  const field = config.content.find((item) => item.name === "settings").fields
    .find((item) => item.name === "featured_projects");
  assert.equal(field.type, "reference");
  assert.deepEqual(field.options, {
    collection: "projects", multiple: true, max: 4, value: "{basename}",
    label: "{fields.title_sk}", search: "title_sk"
  });
  assert.equal(config.content.find((item) => item.name === "projects").fields
    .some((item) => item.name === "featured"), false);
  const categoriesConfig = config.content.find((item) => item.name === "categories");
  assert.equal(categoriesConfig.type, "file");
  assert.equal(categoriesConfig.list, true);
  const categoryField = config.content.find((item) => item.name === "projects").fields
    .find((item) => item.name === "categories");
  assert.equal(categoryField.type, "reference");
  assert.deepEqual(categoryField.options, {
    collection: "categories", multiple: true, value: "{id}", label: "{name_sk}", search: "name_sk"
  });
  const idPattern = new RegExp(categoriesConfig.fields.find((item) => item.name === "id").pattern.regex);
  assert.ok(idPattern.test("robotika-2"));
  assert.ok(!idPattern.test("all") && !idPattern.test("dve slova"));

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "project-list-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const name of ["content", "scripts", "templates", "css", "js", "CNAME"]) {
    fs.cpSync(path.join(root, name), path.join(dir, name), { recursive: true });
  }
  fs.symlinkSync(path.join(root, "node_modules"), path.join(dir, "node_modules"));
  for (const name of ["meteor-station.md", "interaktivny-atlas-oblohy.md"]) {
    fs.rmSync(path.join(dir, "content/projects", name));
  }
  const categoriesPath = path.join(dir, "content/categories.yml");
  const categories = yaml.load(fs.readFileSync(categoriesPath, "utf8"));
  categories.push({ id: "robotika", name_sk: "Robotika a AI", name_en: "Robotics & AI" });
  fs.writeFileSync(categoriesPath, yaml.dump(categories));
  fs.writeFileSync(path.join(dir, "content/uploads/unoptimized.svg"), "<svg xmlns=\"http://www.w3.org/2000/svg\"/>");
  for (let i = 1; i <= 6; i++) {
    const meta = {
      title_sk: `Projekt ${i}`, title_en: `Project ${i}`, order: i,
      categories: [i === 4 ? "astro" : "sw", ...(i === 5 ? ["robotika"] : [])],
      ...(i === 1 ? { preview_image: "/images/unoptimized.svg" } : {}),
      ...([3, 5].includes(i) ? { preview_image: "/images/meteor_radar_dashboard.png" } : {})
    };
    fs.writeFileSync(path.join(dir, `content/projects/project-${i}.md`), `---\n${yaml.dump(meta)}---\n`);
  }
  const settingsPath = path.join(dir, "content/settings.yml");
  const settings = yaml.load(fs.readFileSync(settingsPath, "utf8"));
  settings.favicon = "";
  const build = (featured) => {
    settings.featured_projects = featured;
    fs.writeFileSync(settingsPath, yaml.dump(settings));
    return spawnSync(process.execPath, ["scripts/build.js"], { cwd: dir, encoding: "utf8" });
  };
  const readRows = (lang) => {
    const html = fs.readFileSync(path.join(dir, "public", lang, "index.html"), "utf8");
    const list = html.match(/<ul class="project-list" id="projectList">([\s\S]*?)<\/ul>/)?.[1];
    assert.ok(list);
    const rows = [...list.matchAll(/<li class="([^"]*)" data-cat="([^"]*)">\s*<span class="line-num">(\d+)<\/span>/g)]
      .map((match) => ({ classes: match[1], categories: match[2], number: match[3] }));
    assert.match(html, /<body id="top">/);
    assert.match(html, lang === "sk" ? /href="#top">Späť na začiatok ↑/ : /href="#top">Back to top ↑/);
    assert.match(html, /<\/ul>\s*<button type="button" class="expand-btn" id="toggleMoreProjects" aria-controls="projectList" aria-expanded="false" hidden>/);
    assert.ok(rows.every((row) => !row.classes.includes("is-collapsed")));
    return rows;
  };
  const previewTags = (lang) => {
    const html = fs.readFileSync(path.join(dir, "public", lang, "index.html"), "utf8");
    const list = html.match(/<ul class="project-list" id="projectList">([\s\S]*?)<\/ul>/)?.[1];
    assert.ok(list);
    return [...list.matchAll(/<li class="project-row[^"]*"[^>]*>([\s\S]*?)<\/li>/g)]
      .map((match) => ({
        number: match[1].match(/class="line-num">(\d+)/)?.[1],
        image: match[1].match(/<img\b[^>]*>/)?.[0]
      }));
  };

  let result = build(["project-5"]);
  assert.equal(result.status, 0, result.stderr);
  for (const lang of ["sk", "en"]) {
    assert.deepEqual(readRows(lang).map((row) => row.number), ["05", "01", "02", "03", "04", "06"]);
    const home = fs.readFileSync(path.join(dir, "public", lang, "index.html"), "utf8");
    const label = lang === "sk" ? "Robotika a AI" : "Robotics &amp; AI";
    assert.ok(home.includes(`data-filter="robotika" aria-pressed="false">${label}</button>`));
    assert.ok(home.includes(lang === "sk" ? ">Astronómia</button>" : ">Astronomy</button>"));
    const previews = previewTags(lang);
    assert.equal(previews[0].number, "05");
    assert.match(previews[0].image, /loading="eager" fetchpriority="high"/);
    assert.match(previews.find((row) => row.number === "01").image, /loading="lazy"/);
    assert.match(previews.find((row) => row.number === "03").image, /loading="lazy"/);
    assert.ok(previews.slice(1).every((row) => !row.image?.includes('fetchpriority="high"')));
  }
  const rows = readRows("en").map((row) => {
    const classes = new Set(row.classes.split(" "));
    return {
      number: row.number,
      classList: {
        toggle(name, active) { if (active) classes.add(name); else classes.delete(name); },
        contains(name) { return classes.has(name); }
      },
      getAttribute(name) { return name === "data-cat" ? row.categories : null; }
    };
  });
  function button(filter) {
    return {
      hidden: true, textContent: "", attributes: {}, listeners: {},
      classList: { add() {}, remove() {} },
      setAttribute(name, value) { this.attributes[name] = value; },
      getAttribute(name) { return name === "data-filter" ? filter : null; },
      addEventListener(name, listener) { this.listeners[name] = listener; }
    };
  }
  const toggle = button();
  const all = button("all");
  const sw = button("sw");
  const astro = button("astro");
  const hw = button("hw");
  const robotika = button("robotika");
  const status = {};
  let ready;
  const document = {
    currentScript: { dataset: { showMore: "Show all", showLess: "Collapse",
      statusTemplate: "Showing {visible} of {total} projects" } },
    getElementById(id) { return { toggleMoreProjects: toggle, projectsStatus: status }[id] || null; },
    querySelector() { return null; },
    querySelectorAll(selector) {
      return selector === "#projectList .project-row" ? rows : [all, sw, astro, hw, robotika];
    },
    addEventListener(_name, listener) { ready = listener; }
  };
  vm.runInNewContext(fs.readFileSync(path.join(dir, "public/js/app.js"), "utf8"), { document });
  ready();
  const visible = () => rows.filter((row) =>
    !row.classList.contains("is-collapsed") && !row.classList.contains("is-hidden-by-filter"))
    .map((row) => row.number);
  assert.deepEqual(visible(), ["05", "01", "02", "03"]);
  assert.equal(toggle.hidden, false);
  assert.equal(status.textContent, "Showing 4 of 6 projects");
  toggle.listeners.click();
  assert.deepEqual(visible(), ["05", "01", "02", "03", "04", "06"]);
  assert.equal(toggle.textContent, "Collapse");
  assert.equal(toggle.attributes["aria-expanded"], "true");
  toggle.listeners.click();
  sw.listeners.click();
  assert.deepEqual(visible(), ["05", "01", "02", "03"]);
  assert.equal(status.textContent, "Showing 4 of 5 projects");
  toggle.listeners.click();
  assert.deepEqual(visible(), ["05", "01", "02", "03", "06"]);
  astro.listeners.click();
  assert.deepEqual(visible(), ["04"]);
  assert.equal(toggle.hidden, true);
  hw.listeners.click();
  assert.deepEqual(visible(), []);
  assert.equal(toggle.hidden, true);
  robotika.listeners.click();
  assert.deepEqual(visible(), ["05"]);
  assert.equal(toggle.hidden, true);

  result = build(["project-6", "project-5", "project-4", "project-2"]);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(readRows("en").map((row) => row.number), ["02", "04", "05", "06", "01", "03"]);
  const noFirstPreview = previewTags("en");
  assert.equal(noFirstPreview[0].image, undefined);
  assert.ok(noFirstPreview.slice(1).filter((row) => row.image)
    .every((row) => row.image.includes('loading="lazy"') && !row.image.includes("fetchpriority")));
  result = build([]);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(readRows("en").map((row) => row.number), ["01", "02", "03", "04", "05", "06"]);
  const unoptimizedFirst = previewTags("en");
  assert.match(unoptimizedFirst[0].image, /src="\/images\/unoptimized\.svg"/);
  assert.match(unoptimizedFirst[0].image, /loading="eager" fetchpriority="high"/);
  assert.match(unoptimizedFirst.find((row) => row.number === "05").image, /loading="lazy"/);
  for (const invalid of [
    ["project-1", "project-2", "project-3", "project-4", "project-5"],
    ["project-1", "project-1"], ["missing-project"]
  ]) {
    result = build(invalid);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Invalid featured_projects/);
  }
  for (const invalid of [
    [...categories, categories[0]],
    [...categories, { id: "all", name_sk: "Všetky", name_en: "All" }],
    [...categories, { id: "missing-name", name_sk: "Bez názvu", name_en: "" }]
  ]) {
    fs.writeFileSync(categoriesPath, yaml.dump(invalid));
    result = build([]);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Invalid category/);
  }
  fs.writeFileSync(categoriesPath, yaml.dump(categories.filter((item) => item.id !== "robotika")));
  result = build([]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unknown category "robotika" for project "project-5"/);
});

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import * as yaml from "js-yaml";
import sharp from "sharp";

const root = process.cwd();

test("CMS projects and uploaded images are published in both languages", async (t) => {
  const siteSettings = yaml.load(fs.readFileSync(path.join(root, "content/settings.yml"), "utf8"));
  const projectPath = path.join(root, "content/projects/meteor-station.md");
  const projectMarkdown = fs.readFileSync(projectPath, "utf8");
  const projectFrontmatter = /^---\n([\s\S]*?)\n---/.exec(projectMarkdown);
  assert.ok(projectFrontmatter);
  const projectData = yaml.load(projectFrontmatter[1]);
  for (const language of ["sk", "en"]) {
    assert.match(projectData[`body_${language}`], /!\[[^\]]+\]\(\/images\/meteor_radar_dashboard\.png\)/);
  }
  assert.ok(fs.existsSync(path.join(root, "content/uploads/meteor_radar_dashboard.png")));

  const config = yaml.load(fs.readFileSync(path.join(root, ".pages.yml"), "utf8"));
  const projects = config.content.find((item) => item.name === "projects");
  const settingsConfig = config.content.find((item) => item.name === "settings");
  const settingsFields = settingsConfig.fields;
  const i18n = settingsFields.find((field) => field.name === "i18n");
  const editableTextFields = [
    "page_title", "page_description",
    "nav_about", "about_h1", "about_p1", "nav_work", "work_h2", "work_p1",
    "work_p2", "nav_contact", "contact_h2", "c_email_lbl", "c_obs_lbl"
  ];

  assert.equal(config.media.input, "content/uploads");
  assert.equal(config.media.output, "/images");
  assert.deepEqual(config.media.categories, ["image"]);
  assert.equal(projects.subfolders, false);
  assert.equal(projects.filename, "{slug}.md");
  assert.equal(projects.fields.find((field) => field.name === "preview_image")?.type, "image");
  assert.deepEqual(projects.fields.slice(0, 7).map((field) => field.name), [
    "title_sk", "slug_sk", "title_en", "slug_en", "preview_image", "preview_alt_sk", "preview_alt_en"
  ]);
  assert.ok(projects.fields.filter((field) => ["preview_alt_sk", "preview_alt_en"].includes(field.name))
    .every((field) => field.type === "string"));
  assert.equal(config.content.some((item) => item.name === "meteor_station"), false);
  for (const language of ["sk", "en"]) {
    const languageFields = i18n.fields.find((field) => field.name === language);
    assert.deepEqual(languageFields.fields.map((field) => field.name), editableTextFields);
    assert.equal(languageFields.fields.find((field) => field.name === "page_title")?.type, "string");
    assert.equal(languageFields.fields.find((field) => field.name === "page_description")?.type, "text");
  }
  assert.deepEqual(settingsFields.find((field) => field.name === "contact").fields.map((field) => field.name), [
    "email", "github", "observatory"
  ]);
  for (const field of projects.fields.filter((item) => ["body_sk", "body_en"].includes(item.name))) {
    assert.deepEqual(field.options.preserve, [
      { start: "\\[", end: "\\]" }, { start: "\\(", end: "\\)" }
    ]);
  }

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "site-build-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const name of ["content", "scripts", "templates", "css", "js", "CNAME"]) {
    fs.cpSync(path.join(root, name), path.join(dir, name), { recursive: true });
  }
  fs.symlinkSync(path.join(root, "node_modules"), path.join(dir, "node_modules"));

  const actualContentBuild = spawnSync(process.execPath, ["scripts/build.js"], {
    cwd: dir,
    encoding: "utf8"
  });
  assert.equal(actualContentBuild.status, 0, actualContentBuild.stderr);
  for (const asset of ["css/styles.css", "js/analytics.js", "js/app.js", "js/translations.js"]) {
    const source = fs.readFileSync(path.join(root, asset));
    const output = fs.readFileSync(path.join(dir, "public", asset));
    assert.ok(output.length < source.length, `${asset} should be minified`);
    if (asset.endsWith(".js")) {
      const syntaxCheck = spawnSync(process.execPath, ["--check", path.join(dir, "public", asset)], {
        encoding: "utf8"
      });
      assert.equal(syntaxCheck.status, 0, syntaxCheck.stderr);
    }
  }
  for (const [lang, projectPath] of [["sk", "projekty"], ["en", "projects"]]) {
    const home = fs.readFileSync(path.join(dir, "public", lang, "index.html"), "utf8");
    const jsonLdMatch = home.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/);
    assert.ok(jsonLdMatch, `${lang} home page should include JSON-LD`);
    const structuredData = JSON.parse(jsonLdMatch[1]);
    assert.equal(structuredData["@context"], "https://schema.org");
    assert.deepEqual(structuredData["@graph"].map((item) => item["@type"]), ["Person", "WebSite"]);
    assert.equal(structuredData["@graph"][0]["@id"], `${siteSettings.domain}/#person`);
    assert.equal(structuredData["@graph"][1].name, siteSettings.site_name);
    assert.deepEqual(structuredData["@graph"][1].inLanguage, ["en", "sk"]);
    const previewAlt = lang === "sk"
      ? "Dashboard meteorickej stanice s počtom meteorov, grafmi a spektrogramom"
      : "Meteor station dashboard with meteor counts, charts, and a meteor-shower spectrogram";
    const atlasAlt = lang === "sk"
      ? "Interaktívny atlas oblohy s mapou hviezd a astronomickými údajmi"
      : "Interactive sky atlas showing a star map and astronomy data";
    const about = home.match(/<section id="o-mne"[\s\S]*?<\/section>/)?.[0];
    const contact = home.match(/<section id="kontakt"[\s\S]*?<\/section>/)?.[0];
    assert.ok(about && contact);
    const navigation = home.match(/<nav class="main-nav"[\s\S]*?<\/nav>/)?.[0];
    assert.ok(navigation);
    assert.deepEqual([...navigation.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]),
      ["o-mne", "projekty", "praca", "kontakt"]);
    assert.deepEqual([...home.matchAll(/<section id="(o-mne|projekty|praca|kontakt)"/g)].map((match) => match[1]),
      ["o-mne", "projekty", "praca", "kontakt"]);
    assert.doesNotMatch(about, /class="subtitle"/);
    assert.doesNotMatch(home, /mimo-prace|Outside work|Mimo práce/);
    assert.doesNotMatch(contact, /Hlohovec, (?:Slovensko|Slovakia)/);
    assert.match(contact, /mailto:/);
    assert.ok(home.includes(`alt="${previewAlt}"`));
    assert.ok(home.includes(`alt="${atlasAlt}"`));
    assert.doesNotMatch(home, /<img\b[^>]*\balt=""/);

    const html = fs.readFileSync(
      path.join(dir, "public", lang, projectPath, "meteor-station/index.html"),
      "utf8"
    );
    const image = html.match(/<picture class="project-image"><source type="image\/webp" srcset="([^"]+)" sizes="([^"]+)"><img loading="eager" fetchpriority="high" decoding="async" src="([^"]+)" srcset="([^"]+)" sizes="([^"]+)"[^>]*alt="[^"]+">/);
    assert.ok(image, `${lang} article should render its CMS image`);
    assert.equal(image[2], image[5]);
    assert.ok(fs.existsSync(path.join(dir, "public", image[3])));
    const webpCandidates = image[1].split(", ");
    const jpegCandidates = image[4].split(", ");
    assert.deepEqual(webpCandidates.map((candidate) => candidate.split(" ")[1]), ["600w", "800w", "1200w"]);
    assert.deepEqual(jpegCandidates.map((candidate) => candidate.split(" ")[1]), ["600w", "800w", "1200w"]);
    const worker = fs.readFileSync(path.join(dir, "public/service-worker.js"), "utf8");
    const offlineAssets = JSON.parse(worker.match(/const ASSETS = (.*);/)[1]);
    for (const candidate of [...webpCandidates, ...jpegCandidates]) {
      const [assetPath, descriptor] = candidate.split(" ");
      const asset = path.join(dir, "public", assetPath);
      assert.ok(fs.existsSync(asset));
      const metadata = await sharp(asset).metadata();
      assert.equal(metadata.width, Number.parseInt(descriptor, 10));
      assert.equal(metadata.height, Math.round(metadata.width * 675 / 1200));
      assert.ok(offlineAssets.includes(assetPath));
    }
    assert.ok(html.includes('<annotation encoding="application/x-tex">S_{event} = T \\times 10^{SNR/10}</annotation>'));
    assert.ok(html.includes('<annotation encoding="application/x-tex">q = \\frac{4\\pi^2DT}{\\lambda^2r_e}</annotation>'));
    assert.match(html, /<mfrac>/);
    assert.match(html, /<msub>/);
  }
  fs.rmSync(path.join(dir, "content/projects/interaktivny-atlas-oblohy.md"));
  fs.rmSync(path.join(dir, "content/projects/meteor-station.md"));

  const settingsPath = path.join(dir, "content/settings.yml");
  const settings = yaml.load(fs.readFileSync(settingsPath, "utf8"));
  settings.contact.email = "editor+test@example.test";
  settings.social_image = "";
  fs.writeFileSync(settingsPath, yaml.dump(settings));

  const projectDir = path.join(dir, "content/projects/meteor-station");
  fs.mkdirSync(projectDir, { recursive: true });
  const metadata = Object.fromEntries(
    Object.entries(projectData).filter(([key]) => !["body_sk", "body_en", "slug_sk", "slug_en"].includes(key))
  );
  metadata.title_sk = "Upravený názov";
  metadata.title_en = "Updated title";
  metadata.preview_image = "/images/preview.png";
  fs.writeFileSync(path.join(projectDir, "project.yml"), yaml.dump(metadata));
  const formattedContent = [
    "Inline $x_1$, \\(c_1\\), and price $5 and $10.",
    "",
    "$$q = \\frac{a}{b}$$",
    "",
    "$$",
    "\\frac{c}{d}",
    "$$",
    "",
    "| Name | Value |",
    "| --- | ---: |",
    "| One | 1 |",
    "",
    "![Druhý obrázok](/images/second.png)",
    "",
    "![Portrét](/images/portrait.png)",
    "",
    "![Stredný](/images/medium-small.png)",
    "",
    "![Tenký](/images/sliver.png)",
    "",
    "```python",
    "print('$not_math$')",
    "```"
  ].join("\n");
  fs.writeFileSync(path.join(projectDir, "sk.md"), `---\n---\n# Slovenský obsah\n\n![Obrázok](images/test.png)\n\n${formattedContent}\n`);
  fs.writeFileSync(path.join(projectDir, "en.md"), `# English content\n\n![Image](images/test.png)\n\n${formattedContent}\n`);
  fs.mkdirSync(path.join(projectDir, "images"));
  fs.writeFileSync(path.join(projectDir, "images/legacy.png"), "legacy");
  const uploadsDir = path.join(dir, config.media.input);
  for (const [name, width, height, background] of [
    ["test.png", 64, 32, "#ef4444"],
    ["preview.png", 1600, 800, "#3b82f6"],
    ["second.png", 80, 40, "#22c55e"],
    ["portrait.png", 1000, 2400, "#eab308"],
    ["medium-small.png", 700, 350, "#f97316"],
    ["sliver.png", 1, 2400, "#a855f7"]
  ]) {
    await sharp({ create: { width, height, channels: 4, background } })
      .png()
      .toFile(path.join(uploadsDir, name));
  }
  fs.writeFileSync(path.join(dir, "content/projects/new-project.md"), `---\n${yaml.dump({
    title_sk: "Nový projekt",
    title_en: "New project",
    preview_image: "/images/preview.png",
    body_sk: `Slovenský text ![Obrázok](/images/test.png)\n\n${formattedContent}`,
    body_en: `English text ![Image](/images/test.png)\n\n${formattedContent}`
  })}---\n`);
  fs.writeFileSync(path.join(dir, "content/projects/no-preview.md"), `---\n${yaml.dump({
    title_sk: "Bez náhľadu",
    title_en: "No preview"
  })}---\n`);

  const result = spawnSync(process.execPath, ["scripts/build.js"], {
    cwd: dir,
    encoding: "utf8"
  });
  assert.equal(result.status, 0, result.stderr);

  for (const [lang, projectPath, title, text, newText] of [
    ["sk", "projekty", "Upravený názov", "Slovenský obsah", "Slovenský text"],
    ["en", "projects", "Updated title", "English content", "English text"]
  ]) {
    const home = fs.readFileSync(path.join(dir, "public", lang, "index.html"), "utf8");
    assert.ok(home.includes(lang === "sk" ? 'alt="Nový projekt"' : 'alt="New project"'));
    assert.match(home, /<li class="project-row[^"]* has-preview"[^>]*>[\s\S]*?<picture class="project-preview"><source type="image\/webp" srcset="\/images\/_optimized\/[a-f0-9]+-600\.webp 600w, \/images\/_optimized\/[a-f0-9]+\.webp 1200w" sizes="[^"]+"><img src="\/images\/_optimized\/[a-f0-9]+-600\.jpg" srcset="\/images\/_optimized\/[a-f0-9]+-600\.jpg 600w, \/images\/_optimized\/[a-f0-9]+\.jpg 1200w" sizes="[^"]+"/);
    assert.match(home, /<li class="project-row[^"]* has-preview"[^>]*>[\s\S]*?class="project-meta"[\s\S]*?class="project-preview"[\s\S]*?class="project-body"/);
    assert.match(home, /project-title">Upravený názov|project-title">Updated title/);
    assert.equal((home.match(/<picture class="project-preview">/g) || []).length, 2);
    const previewImage = home.match(/<picture class="project-preview"><source type="image\/webp" srcset="([^"]+)" sizes="[^"]+"><img src="([^"]+)" srcset="([^"]+)"/);
    assert.ok(previewImage);
    for (const [, imagePath] of [
      ...previewImage[1].matchAll(/(\/images\/_optimized\/[a-f0-9]+(?:-600)?\.webp)/g),
      ...previewImage[2].matchAll(/(\/images\/_optimized\/[a-f0-9]+(?:-600)?\.jpg)/g),
      ...previewImage[3].matchAll(/(\/images\/_optimized\/[a-f0-9]+(?:-600)?\.jpg)/g)
    ]) {
      assert.ok(fs.existsSync(path.join(dir, "public", imagePath)));
    }
    const previewMetadata = await sharp(path.join(dir, "public", previewImage[2])).metadata();
    assert.equal(previewMetadata.width, 600);
    assert.equal(previewMetadata.height, 300);
    assert.match(home, /<head>[\s\S]*<script src="\/js\/app\.js"[\s\S]*?defer><\/script>[\s\S]*<\/head>/);
    const emailLink = home.match(/<div id="emailContact"[^>]*><a href="mailto:([^"]*)">([^<]*)<\/a>/);
    assert.ok(emailLink);
    assert.ok(!home.includes(settings.contact.email));
    const decodeEntities = (value) => value.replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)));
    assert.equal(decodeEntities(emailLink[1]), settings.contact.email);
    assert.equal(decodeEntities(emailLink[2]), settings.contact.email);

    const base = path.join(dir, "public", lang, projectPath);
    const html = fs.readFileSync(path.join(base, "meteor-station/index.html"), "utf8");
    const newHtml = fs.readFileSync(path.join(base, "new-project/index.html"), "utf8");
    assert.ok(html.includes(title));
    assert.ok(html.includes(text));
    for (const projectHtml of [html, newHtml]) {
      assert.match(projectHtml, /<picture class="project-image"><source type="image\/webp" srcset="\/images\/_optimized\/[a-f0-9]+\.webp 64w" sizes="[^"]+"><img loading="eager" fetchpriority="high" decoding="async" src="\/images\/_optimized\/[a-f0-9]+\.jpg" srcset="\/images\/_optimized\/[a-f0-9]+\.jpg 64w" sizes="[^"]+" width="64" height="32" alt="(?:Obrázok|Image)">/);
      assert.match(projectHtml, /<img loading="lazy" decoding="async" src="\/images\/_optimized\/[a-f0-9]+\.jpg" srcset="\/images\/_optimized\/[a-f0-9]+\.jpg 80w" sizes="[^"]+" width="80" height="40" alt="Druhý obrázok">/);
      const portrait = projectHtml.match(/<source type="image\/webp" srcset="([^"]+)" sizes="[^"]+"><img[^>]+alt="Portrét">/);
      assert.ok(portrait);
      const candidates = portrait[1].split(", ");
      assert.equal(candidates.length, 3);
      let previousWidth = 0;
      for (const candidate of candidates) {
        const [assetPath, descriptor] = candidate.split(" ");
        const metadata = await sharp(path.join(dir, "public", assetPath)).metadata();
        assert.equal(metadata.width, Number.parseInt(descriptor, 10));
        assert.ok(metadata.width > previousWidth && metadata.width <= 1000 && metadata.height <= 1600);
        assert.ok(Math.abs(metadata.height / metadata.width - 2.4) < 0.01);
        previousWidth = metadata.width;
      }
      const mediumImage = projectHtml.match(/<source type="image\/webp" srcset="([^"]+)" sizes="[^"]+"><img[^>]+alt="Stredný">/);
      assert.ok(mediumImage);
      assert.deepEqual(mediumImage[1].split(", ").map((candidate) => candidate.split(" ")[1]), ["600w", "700w"]);
      const thinImage = projectHtml.match(/<source type="image\/webp" srcset="([^"]+)" sizes="[^"]+"><img[^>]+alt="Tenký">/);
      assert.ok(thinImage);
      assert.match(thinImage[1], /^[^, ]+\.webp 1w$/);
    }
    assert.match(html, /<meta property="og:image" content="https:\/\/dtorac\.dev\/images\/_optimized\/[a-f0-9]+\.jpg">/);
    assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
    assert.match(html, /<meta name="twitter:image" content="https:\/\/dtorac\.dev\/images\/_optimized\/[a-f0-9]+\.jpg">/);
    assert.ok(!html.includes("<hr>"));
    assert.ok(newHtml.includes(newText));
    for (const projectHtml of [html, newHtml]) {
      assert.match(projectHtml, /class="katex"/);
      assert.ok(projectHtml.includes('<annotation encoding="application/x-tex">c_1</annotation>'));
      assert.equal((projectHtml.match(/class="katex-display"/g) || []).length, 2);
      assert.ok(projectHtml.includes("price $5 and $10"));
      assert.ok(projectHtml.includes("$not_math$"));
      assert.match(projectHtml, /class="table-scroll" role="region"[^>]*tabindex="0"><table>/);
      assert.match(projectHtml, /<pre[^>]*class="shiki/);
      assert.ok(projectHtml.includes('/css/katex.min.css'));
    }
    const noPreviewHtml = fs.readFileSync(path.join(base, "no-preview/index.html"), "utf8");
    assert.ok(!noPreviewHtml.includes('property="og:image"'));
    assert.match(noPreviewHtml, /<meta name="twitter:card" content="summary">/);
    assert.equal(fs.readFileSync(path.join(base, "meteor-station/images/legacy.png"), "utf8"), "legacy");
  }
  assert.ok(fs.existsSync(path.join(dir, "public/images/test.png")));
  const jpegPaths = new Set();
  for (const [lang, projectPath] of [["sk", "projekty"], ["en", "projects"]]) {
    const html = fs.readFileSync(path.join(dir, "public", lang, projectPath, "meteor-station/index.html"), "utf8");
    for (const [, imagePath] of html.matchAll(/<img[^>]*src="(\/images\/_optimized\/[a-f0-9]+\.jpg)"/g)) {
      jpegPaths.add(imagePath);
    }
  }
  assert.ok(jpegPaths.size > 0);
  for (const imagePath of jpegPaths) {
    assert.ok(fs.existsSync(path.join(dir, "public", imagePath)));
    assert.ok(fs.existsSync(path.join(dir, "public", imagePath.replace(/\.jpg$/, ".webp"))));
  }
  assert.ok(fs.existsSync(path.join(dir, "public/css/katex.min.css")));
  assert.ok(fs.existsSync(path.join(dir, "public/css/fonts/KaTeX_Main-Regular.woff2")));
});

import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as yaml from "js-yaml";
import { Marked, Renderer } from "marked";
import markedKatex from "marked-katex-extension";
import katex from "katex";
import sharp from "sharp";
import { createHighlighter } from "shiki";
import { transform } from "esbuild";

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "content");
const PROJECTS_DIR = path.join(CONTENT_DIR, "projects");
const UPLOADS_DIR = path.join(CONTENT_DIR, "uploads");
const TEMPLATES_DIR = path.join(ROOT, "templates");
const CSS_DIR = path.join(ROOT, "css");
const JS_DIR = path.join(ROOT, "js");
const PUBLIC_DIR = path.join(ROOT, "public");
const KATEX_DIR = path.dirname(fileURLToPath(import.meta.resolve("katex/dist/katex.min.css")));

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderFaviconLink(faviconPath) {
  if (faviconPath == null || faviconPath === "") return "";
  if (typeof faviconPath !== "string" || !faviconPath.startsWith("/") || faviconPath.startsWith("//")) {
    throw new Error('Invalid favicon in content/settings.yml: expected a site-root-relative path such as "/images/favicon.png"');
  }
  return `<link rel="icon" href="${escapeHtml(faviconPath)}">`;
}

function renderStructuredData(settings) {
  const siteUrl = `${settings.domain.replace(/\/+$/, "")}/`;
  const personId = `${siteUrl}#person`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: "Daniel Toráč",
        url: siteUrl,
        jobTitle: "Software Developer & Astronomy Educator",
        worksFor: {
          "@type": "Organization",
          name: "Hvezdáreň a planetárium M. R. Štefánika v Hlohovci"
        },
        knowsAbout: [
          "Astronomy",
          "Astronomy Education",
          "Observational Astronomy",
          "Python",
          "C++",
          "Qt",
          "Software Development",
          "Image Processing",
          "Computer Vision",
          "Embedded Systems",
          "Hardware Development",
          "Telescope Control Systems",
          "Meteor Detection",
          "Astronomical Instrumentation"
        ]
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}#website`,
        url: siteUrl,
        name: settings.site_name,
        inLanguage: ["en", "sk"],
        author: { "@id": personId }
      }
    ]
  };
  const json = JSON.stringify(structuredData, null, 2).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">\n${json}\n</script>`;
}

function encodeHtmlEntities(str = "") {
  return Array.from(String(str), (char) => `&#${char.codePointAt(0)};`).join("");
}

function renderTemplate(tpl, vars) {
  return tpl.replace(/\{\{([a-zA-Z0-9_.]+)\}\}/g, (_, keyPath) => {
    const parts = keyPath.split(".");
    let cur = vars;
    for (const part of parts) {
      if (cur && Object.prototype.hasOwnProperty.call(cur, part)) {
        cur = cur[part];
      } else {
        return "";
      }
    }
    return cur === undefined || cur === null ? "" : String(cur);
  });
}

function applyConditionals(tpl, flags) {
  return tpl
    .replace(/\{\{#if ([a-zA-Z0-9_]+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (_, flagName, inner) => {
      return flags[flagName] ? inner : "";
    })
    .replace(/\s+aria-current=""/g, "");
}

function writeFileEnsured(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
}

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

async function copyMinifiedAssets(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyMinifiedAssets(srcPath, destPath);
    } else if (/\.(?:css|js)$/i.test(entry.name)) {
      const loader = path.extname(entry.name).toLowerCase().slice(1);
      const { code } = await transform(fs.readFileSync(srcPath, "utf8"), {
        loader,
        minify: true
      });
      writeFileEnsured(destPath, code);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function getUploadedImageVariants(src, imageVariants) {
  try {
    const pathname = decodeURIComponent(new URL(src, "https://local.invalid").pathname);
    return imageVariants.get(pathname);
  } catch {
    return undefined;
  }
}

async function hashFile(filePath) {
  const hash = createHash("sha256");
  for await (const chunk of fs.createReadStream(filePath)) {
    hash.update(chunk);
  }
  return hash.digest("hex").slice(0, 20);
}

async function optimizeUploadedImages(faviconPath) {
  const imageVariants = new Map();
  const supportedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp"]);

  async function visit(directory) {
    if (!fs.existsSync(directory)) return;
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const sourcePath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        await visit(sourcePath);
        continue;
      }

      if (!entry.isFile() || !supportedExtensions.has(path.extname(entry.name).toLowerCase())) {
        continue;
      }

      const metadata = await sharp(sourcePath).metadata();
      if (!metadata.width || !metadata.height || (metadata.pages ?? 1) > 1) continue;

      const relativePath = path.relative(UPLOADS_DIR, sourcePath).split(path.sep).join("/");
      if (`/images/${relativePath}` === faviconPath) continue;
      const imageHash = await hashFile(sourcePath);
      const outputDir = path.join(PUBLIC_DIR, "images", "_optimized");
      fs.mkdirSync(outputDir, { recursive: true });

      const webpPath = path.join(outputDir, `${imageHash}.webp`);
      const jpegPath = path.join(outputDir, `${imageHash}.jpg`);
      const resized = sharp(sourcePath)
        .rotate()
        .resize({ width: 1200, height: 1600, fit: "inside", withoutEnlargement: true });
      const [, jpeg] = await Promise.all([
        resized.clone().webp({ quality: 80, effort: 5 }).toFile(webpPath),
        resized.clone().flatten({ background: "#ffffff" }).jpeg({ quality: 82, mozjpeg: true }).toFile(jpegPath)
      ]);
      let smallVariants;
      if (jpeg.width > 600) {
        const smallWebpPath = path.join(outputDir, `${imageHash}-600.webp`);
        const smallJpegPath = path.join(outputDir, `${imageHash}-600.jpg`);
        const small = sharp(sourcePath)
          .rotate()
          .resize({ width: 600, height: 800, fit: "inside", withoutEnlargement: true });
        const [smallWebp, smallJpeg] = await Promise.all([
          small.clone().webp({ quality: 80, effort: 5 }).toFile(smallWebpPath),
          small.clone().flatten({ background: "#ffffff" }).jpeg({ quality: 82, mozjpeg: true }).toFile(smallJpegPath)
        ]);
        smallVariants = {
          webp: `/images/_optimized/${imageHash}-600.webp`,
          jpeg: `/images/_optimized/${imageHash}-600.jpg`,
          width: smallJpeg.width
        };
        if (smallWebp.width !== smallJpeg.width) {
          throw new Error(`Image variant dimensions do not match for "${sourcePath}"`);
        }
      }

      let mediumVariants;
      if (jpeg.width > 800 || jpeg.height > 1067) {
        const mediumWebpPath = path.join(outputDir, `${imageHash}-800.webp`);
        const mediumJpegPath = path.join(outputDir, `${imageHash}-800.jpg`);
        const medium = sharp(sourcePath)
          .rotate()
          .resize({ width: 800, height: 1067, fit: "inside", withoutEnlargement: true });
        const [mediumWebp, mediumJpeg] = await Promise.all([
          medium.clone().webp({ quality: 80, effort: 5 }).toBuffer({ resolveWithObject: true }),
          medium.clone().flatten({ background: "#ffffff" }).jpeg({ quality: 82, mozjpeg: true }).toBuffer({ resolveWithObject: true })
        ]);
        if (mediumWebp.info.width !== mediumJpeg.info.width) {
          throw new Error(`Image variant dimensions do not match for "${sourcePath}"`);
        }
        if (mediumJpeg.info.width < jpeg.width && mediumJpeg.info.width > (smallVariants?.width || 0)) {
          fs.writeFileSync(mediumWebpPath, mediumWebp.data);
          fs.writeFileSync(mediumJpegPath, mediumJpeg.data);
          mediumVariants = {
            webp: `/images/_optimized/${imageHash}-800.webp`,
            jpeg: `/images/_optimized/${imageHash}-800.jpg`,
            width: mediumJpeg.info.width
          };
        }
      }

      imageVariants.set(`/images/${relativePath}`, {
        webp: `/images/_optimized/${imageHash}.webp`,
        jpeg: `/images/_optimized/${imageHash}.jpg`,
        smallWebp: smallVariants?.webp,
        smallJpeg: smallVariants?.jpeg,
        smallWidth: smallVariants?.width,
        mediumWebp: mediumVariants?.webp,
        mediumJpeg: mediumVariants?.jpeg,
        mediumWidth: mediumVariants?.width,
        width: jpeg.width,
        height: jpeg.height
      });
    }
  }

  await visit(UPLOADS_DIR);
  return imageVariants;
}

function resolveMediaImage(imagePath, label) {
  if (typeof imagePath !== "string" || !imagePath.startsWith("/") || imagePath.startsWith("//")) {
    throw new Error(`The ${label} must be an image in the CMS media library.`);
  }
  const url = new URL(imagePath, "https://local.invalid");
  const pathname = decodeURIComponent(url.pathname);
  if (!pathname.startsWith("/images/") || url.search || url.hash) {
    throw new Error(`The ${label} must be an image in the CMS media library.`);
  }
  const imageRoot = path.resolve(PUBLIC_DIR, "images");
  const source = path.resolve(PUBLIC_DIR, `.${pathname}`);
  if (!source.startsWith(`${imageRoot}${path.sep}`) || !fs.existsSync(source) || !fs.statSync(source).isFile()) {
    throw new Error(`The ${label} image could not be found in the CMS media library.`);
  }
  return source;
}

async function buildPwaIcons(faviconPath) {
  if (!faviconPath) return [];
  const source = resolveMediaImage(faviconPath, "favicon");
  const hash = await hashFile(source);
  const icons = [];
  for (const size of [180, 192, 512]) {
    const urlPath = `/images/pwa/icon-${size}-${hash}.png`;
    const output = path.join(PUBLIC_DIR, urlPath);
    fs.mkdirSync(path.dirname(output), { recursive: true });
    await sharp(source).rotate().resize(size, size, {
      fit: "contain",
      background: "#ffffff"
    }).flatten({ background: "#ffffff" }).png().toFile(output);
    icons.push({ src: urlPath, sizes: `${size}x${size}`, type: "image/png" });
  }
  return icons;
}

async function buildSocialImage(imagePath) {
  if (imagePath == null || imagePath === "") return "";
  const source = resolveMediaImage(imagePath, "social preview");
  const hash = await hashFile(source);
  const urlPath = `/images/_optimized/social-${hash}.jpg`;
  const output = path.join(PUBLIC_DIR, urlPath);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  await sharp(source).rotate()
    .resize({ width: 1200, height: 630, fit: "inside", withoutEnlargement: true })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(output);
  return urlPath;
}

async function buildOfflineWorker() {
  const files = [];
  function collect(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) collect(file);
      else if (entry.isFile() && entry.name !== ".gitkeep" && entry.name !== "CNAME") files.push(file);
    }
  }
  collect(PUBLIC_DIR);
  files.sort();
  const version = createHash("sha256");
  const assets = [];
  for (const file of files) {
    const relative = path.relative(PUBLIC_DIR, file).split(path.sep).join("/");
    const url = `/${relative.split("/").map(encodeURIComponent).join("/")}`;
    assets.push(url.endsWith("/index.html") ? url.slice(0, -"index.html".length) : url);
    version.update(url).update(await hashFile(file));
  }
  const template = fs.readFileSync(path.join(TEMPLATES_DIR, "service-worker.js"), "utf8");
  version.update(template);
  const worker = template
    .replace("__CACHE_NAME__", JSON.stringify(`dtorac-offline-${version.digest("hex").slice(0, 20)}`))
    .replace("__ASSETS__", JSON.stringify(assets));
  writeFileEnsured(path.join(PUBLIC_DIR, "service-worker.js"), worker);
}

function parseFrontmatterMarkdown(raw) {
  const match = /^---\r?\n(?:([\s\S]*?)\r?\n)?---(?:\r?\n|$)([\s\S]*)$/.exec(raw);
  if (!match) {
    return { data: {}, content: raw };
  }
  const data = match[1]?.trim() ? yaml.load(match[1]) || {} : {};
  return { data, content: match[2] || "" };
}

function projectSlugs(meta, fallback) {
  return Object.fromEntries(["sk", "en"].map((lang) => {
    const value = meta[`slug_${lang}`];
    if (value === undefined || value === null || value === "") return [lang, fallback];
    if (typeof value !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
      throw new Error(`Invalid slug_${lang} for project "${fallback}": ${value}`);
    }
    return [lang, value];
  }));
}

function projectPath(project, lang) {
  return lang === "sk"
    ? `/sk/projekty/${project.slugs.sk}/`
    : `/en/projects/${project.slugs.en}/`;
}

function loadCategories() {
  const categories = yaml.load(fs.readFileSync(path.join(CONTENT_DIR, "categories.yml"), "utf8"));
  if (!Array.isArray(categories)) {
    throw new Error("Invalid content/categories.yml: expected a list of categories");
  }
  const ids = new Set();
  for (const category of categories) {
    if (!category || typeof category.id !== "string" ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category.id) ||
        category.id === "all" || ids.has(category.id) ||
        ["name_sk", "name_en"].some((key) => typeof category[key] !== "string" || !category[key].trim())) {
      throw new Error(`Invalid category in content/categories.yml: ${JSON.stringify(category)}`);
    }
    ids.add(category.id);
  }
  return categories;
}

function projectCategories(meta, slug) {
  if (meta.categories == null) return [];
  if (!Array.isArray(meta.categories) || meta.categories.some((category) => typeof category !== "string")) {
    throw new Error(`Invalid categories for project "${slug}": expected a list of category IDs`);
  }
  return meta.categories;
}

function loadProjects(highlighter, imageVariants) {
  if (!fs.existsSync(PROJECTS_DIR)) return [];
  const entries = fs.readdirSync(PROJECTS_DIR, { withFileTypes: true });

  function createMarkdown(lang) {
    const renderer = new Renderer();
    let imageCount = 0;
    renderer.code = ({ text, lang: codeLang }) => {
      const language = codeLang || "text";
      try {
        return highlighter.codeToHtml(text, {
          lang: language,
          theme: "github-dark"
        });
      } catch {
        return `<pre tabindex="0"><code>${escapeHtml(text)}</code></pre>`;
      }
    };
    renderer.table = function (token) {
      const label = lang === "sk" ? "Posúvateľná tabuľka" : "Scrollable table";
      return `<div class="table-scroll" role="region" aria-label="${label}" tabindex="0">${Renderer.prototype.table.call(this, token)}</div>`;
    };
    renderer.image = function (token) {
      const loading = imageCount++ === 0 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
      let html = Renderer.prototype.image.call(this, token);
      const variants = getUploadedImageVariants(token.href, imageVariants);
      if (variants) {
        // Conservatively estimate the article's 68ch; sizes uses default font metrics.
        const sizes = "(max-width: 48rem) calc(100vw - 2 * clamp(1rem, 4vw, 1.5rem)), min(calc(44 * clamp(1rem, 0.9rem + 0.35vw, 1.3125rem)), calc(min(100vw, 66rem) - clamp(1.25rem, 6vw, 5.5rem) - clamp(1.25rem, 5vw, 3rem)))";
        const srcset = (format) => [
          variants.smallWidth && `${variants[`small${format}`]} ${variants.smallWidth}w`,
          variants.mediumWidth && `${variants[`medium${format}`]} ${variants.mediumWidth}w`,
          `${variants[format.toLowerCase()]} ${variants.width}w`
        ].filter(Boolean).join(", ");
        html = html.replace(
          /^<img src="[^"]*"/,
          `<img src="${variants.jpeg}" srcset="${srcset("Jpeg")}" sizes="${sizes}" width="${variants.width}" height="${variants.height}"`
        );
        html = html.replace("<img ", `<img ${loading} decoding="async" `);
        return `<picture class="project-image"><source type="image/webp" srcset="${srcset("Webp")}" sizes="${sizes}">${html}</picture>`;
      }

      html = html.replace("<img ", `<img ${loading} decoding="async" `);
      return html;
    };
    const parser = new Marked({ renderer }, markedKatex({ throwOnError: true }), {
      extensions: [
        {
          name: "bracketMath",
          level: "block",
          start(src) { return src.indexOf("\\["); },
          tokenizer(src) {
            const match = /^\\\[([\s\S]+?)\\\](?:[ \t]*(?:\n|$))/.exec(src);
            if (match) return { type: "bracketMath", raw: match[0], text: match[1].trim() };
          },
          renderer(token) { return katex.renderToString(token.text, { displayMode: true, throwOnError: true }); }
        },
        {
          name: "parenthesisMath",
          level: "inline",
          start(src) { return src.indexOf("\\("); },
          tokenizer(src) {
            const match = /^\\\((.+?)\\\)/.exec(src);
            if (match) return { type: "parenthesisMath", raw: match[0], text: match[1] };
          },
          renderer(token) { return katex.renderToString(token.text, { throwOnError: true }); }
        }
      ]
    });
    return {
      parse(content) {
        imageCount = 0;
        return parser.parse(content);
      }
    };
  }
  const markdown = { sk: createMarkdown("sk"), en: createMarkdown("en") };

  const projects = [];

  for (const entry of entries) {
    if (entry.isDirectory()) {
      const slug = entry.name;
      const dirPath = path.join(PROJECTS_DIR, slug);
      const metaPath = path.join(dirPath, "project.yml");
      if (!fs.existsSync(metaPath)) continue;

      const meta = yaml.load(fs.readFileSync(metaPath, "utf8")) || {};
      const slugs = projectSlugs(meta, slug);
      const skMdPath = path.join(dirPath, "sk.md");
      const enMdPath = path.join(dirPath, "en.md");
      const skMd = fs.existsSync(skMdPath)
        ? parseFrontmatterMarkdown(fs.readFileSync(skMdPath, "utf8")).content
        : (meta.body_sk || "");
      const enMd = fs.existsSync(enMdPath)
        ? parseFrontmatterMarkdown(fs.readFileSync(enMdPath, "utf8")).content
        : (meta.body_en || "");

      const imagesSrc = path.join(dirPath, "images");
      if (fs.existsSync(imagesSrc)) {
        copyDirRecursive(imagesSrc, path.join(PUBLIC_DIR, "sk", "projekty", slugs.sk, "images"));
        copyDirRecursive(imagesSrc, path.join(PUBLIC_DIR, "en", "projects", slugs.en, "images"));
      }

      projects.push({
        slug,
        slugs,
        order: Number.isFinite(Number(meta.order)) ? Number(meta.order) : 999,
        categories: projectCategories(meta, slug),
        tags: meta.tags || "",
        externalUrl: meta.external_url || "",
        previewImage: meta.preview_image || "",
        previewAlt: {
          sk: meta.preview_alt_sk || meta.title_sk || slug,
          en: meta.preview_alt_en || meta.title_en || slug
        },
        title: {
          sk: meta.title_sk || slug,
          en: meta.title_en || slug
        },
        summary: {
          sk: meta.summary_sk || "",
          en: meta.summary_en || ""
        },
        bodyHtml: {
          sk: markdown.sk.parse(skMd),
          en: markdown.en.parse(enMd)
        }
      });
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      const slug = entry.name.slice(0, -3);
      const raw = fs.readFileSync(path.join(PROJECTS_DIR, entry.name), "utf8");
      const { data: meta, content } = parseFrontmatterMarkdown(raw);
      const skMd = meta.body_sk || content;
      const enMd = meta.body_en || content;

      projects.push({
        slug,
        slugs: projectSlugs(meta, slug),
        order: Number.isFinite(Number(meta.order)) ? Number(meta.order) : 999,
        categories: projectCategories(meta, slug),
        tags: meta.tags || "",
        externalUrl: meta.external_url || "",
        previewImage: meta.preview_image || "",
        previewAlt: {
          sk: meta.preview_alt_sk || meta.title_sk || slug,
          en: meta.preview_alt_en || meta.title_en || slug
        },
        title: {
          sk: meta.title_sk || slug,
          en: meta.title_en || slug
        },
        summary: {
          sk: meta.summary_sk || "",
          en: meta.summary_en || ""
        },
        bodyHtml: {
          sk: markdown.sk.parse(skMd),
          en: markdown.en.parse(enMd)
        }
      });
    }
  }

  for (const lang of ["sk", "en"]) {
    const seen = new Map();
    for (const project of projects) {
      const slug = project.slugs[lang];
      if (seen.has(slug)) {
        throw new Error(`Duplicate ${lang} project URL "${slug}": "${seen.get(slug)}" and "${project.slug}"`);
      }
      seen.set(slug, project.slug);
    }
  }
  projects.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
  return projects;
}

function renderProjectRows(projects, featuredProjects, lang, detailLabel, imageVariants) {
  const featured = new Set(featuredProjects);
  return projects
    .map((project, index) => ({ project, number: index + 1 }))
    .sort((a, b) => Number(featured.has(b.project.slug)) - Number(featured.has(a.project.slug)) || a.number - b.number)
    .map(({ project: p, number }, index) => {
      const num = String(number).padStart(2, "0");
      const catsAttr = escapeHtml(p.categories.join(" "));
      const detailHref = projectPath(p, lang);
      const previewVariants = getUploadedImageVariants(p.previewImage, imageVariants);
      const previewAlt = escapeHtml(p.previewAlt[lang]);
      const previewLoading = index === 0 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
      const previewSizes = "(max-width: 768px) calc(100vw - 5rem), 15rem";
      const previewWebpSrcset = previewVariants
        ? [
            previewVariants.smallWidth && `${previewVariants.smallWebp} ${previewVariants.smallWidth}w`,
            `${previewVariants.webp} ${previewVariants.width}w`
          ].filter(Boolean).join(", ")
        : "";
      const previewJpegSrcset = previewVariants
        ? [
            previewVariants.smallWidth && `${previewVariants.smallJpeg} ${previewVariants.smallWidth}w`,
            `${previewVariants.jpeg} ${previewVariants.width}w`
          ].filter(Boolean).join(", ")
        : "";
      const previewImageHtml = p.previewImage
        ? previewVariants
          ? `<picture class="project-preview"><source type="image/webp" srcset="${previewWebpSrcset}" sizes="${previewSizes}"><img src="${previewVariants.smallJpeg || previewVariants.jpeg}" srcset="${previewJpegSrcset}" sizes="${previewSizes}" alt="${previewAlt}" width="${previewVariants.width}" height="${previewVariants.height}" ${previewLoading} decoding="async"></picture>`
          : `<img class="project-preview" src="${escapeHtml(p.previewImage)}" alt="${previewAlt}" ${previewLoading} decoding="async">`
        : "";

      const extLinkHtml = p.externalUrl
        ? `<div><a href="${escapeHtml(p.externalUrl)}" target="_blank" rel="noopener noreferrer" class="project-link">${escapeHtml(p.externalUrl.replace(/^https?:\/\//, ""))}</a></div>`
        : "";

      return `
                <li class="project-row${previewImageHtml ? " has-preview" : ""}" data-cat="${catsAttr}">
                    <span class="line-num">${num}</span>
                    <div class="project-meta">
                        <a href="${detailHref}" class="project-title">${escapeHtml(p.title[lang])}</a>
                        <span class="project-tags">${escapeHtml(p.tags)}</span>
                    </div>
                    ${previewImageHtml}
                    <div class="project-body">
                        <span>${escapeHtml(p.summary[lang])}</span>
                        ${extLinkHtml}
                        <div><a href="${detailHref}" class="project-link">${escapeHtml(detailLabel)}</a></div>
                    </div>
                </li>`;
    })
    .join("\n");
}

async function build() {
  const settingsPath = path.join(CONTENT_DIR, "settings.yml");
  const settings = yaml.load(fs.readFileSync(settingsPath, "utf8"));
  if (!["sk", "en"].includes(settings.default_lang)) {
    throw new Error('Invalid default_lang in content/settings.yml: expected "sk" or "en"');
  }
  const faviconLink = renderFaviconLink(settings.favicon);
  const structuredData = renderStructuredData(settings);
  const homeTpl = fs.readFileSync(path.join(TEMPLATES_DIR, "home.html"), "utf8");
  const projectTpl = fs.readFileSync(path.join(TEMPLATES_DIR, "project.html"), "utf8");
  const consentTpl = fs.readFileSync(path.join(TEMPLATES_DIR, "cookie-consent.html"), "utf8");
  const themeToggleTpl = fs.readFileSync(path.join(TEMPLATES_DIR, "theme-toggle.html"), "utf8");
  const privacyTpl = fs.readFileSync(path.join(TEMPLATES_DIR, "privacy.html"), "utf8");

  const highlighter = await createHighlighter({
    themes: ["github-dark"],
    langs: ["python", "cpp", "c", "javascript", "bash", "yaml", "json", "text"]
  });

  fs.rmSync(PUBLIC_DIR, { recursive: true, force: true });
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });

  await copyMinifiedAssets(CSS_DIR, path.join(PUBLIC_DIR, "css"));
  fs.copyFileSync(path.join(KATEX_DIR, "katex.min.css"), path.join(PUBLIC_DIR, "css", "katex.min.css"));
  fs.cpSync(path.join(KATEX_DIR, "fonts"), path.join(PUBLIC_DIR, "css", "fonts"), { recursive: true });
  await copyMinifiedAssets(JS_DIR, path.join(PUBLIC_DIR, "js"));
  copyDirRecursive(UPLOADS_DIR, path.join(PUBLIC_DIR, "images"));
  const imageVariants = await optimizeUploadedImages(settings.favicon);
  const icons = await buildPwaIcons(settings.favicon);
  const socialImagePath = await buildSocialImage(settings.social_image);
  const socialImageUrl = socialImagePath ? new URL(socialImagePath, `${settings.domain}/`).href : "";
  const appleIcon = icons.find((icon) => icon.sizes === "180x180");
  const pwaHead = `<link rel="manifest" href="/manifest.webmanifest">
    <meta name="theme-color" content="#ffffff">
    <meta name="apple-mobile-web-app-capable" content="yes">
    ${appleIcon ? `<link rel="apple-touch-icon" href="${appleIcon.src}">` : ""}
    <script src="/js/pwa.js" defer></script>`;
  writeFileEnsured(path.join(PUBLIC_DIR, "manifest.webmanifest"), JSON.stringify({
    id: "/",
    name: settings.site_name,
    short_name: settings.site_name,
    start_url: `/${settings.default_lang}/`,
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: icons.filter((icon) => icon.sizes !== "180x180")
  }, null, 2));

  const cnameSrc = path.join(ROOT, "CNAME");
  if (fs.existsSync(cnameSrc)) {
    fs.copyFileSync(cnameSrc, path.join(PUBLIC_DIR, "CNAME"));
  }

  const categories = loadCategories();
  const projects = loadProjects(highlighter, imageVariants);
  const categoryIds = new Set(categories.map((category) => category.id));
  for (const project of projects) {
    for (const id of project.categories) {
      if (!categoryIds.has(id)) {
        throw new Error(`Unknown category "${id}" for project "${project.slug}" in content/categories.yml`);
      }
    }
  }
  const featuredProjects = settings.featured_projects ?? [];
  if (!Array.isArray(featuredProjects) || featuredProjects.length > 4 ||
      featuredProjects.some((slug) => typeof slug !== "string" || !projects.some((project) => project.slug === slug)) ||
      new Set(featuredProjects).size !== featuredProjects.length) {
    throw new Error("Invalid featured_projects in content/settings.yml: select up to four distinct existing projects");
  }

  for (const lang of ["sk", "en"]) {
    const i18n = settings.i18n[lang];
    const otherLang = lang === "sk" ? "en" : "sk";
    const canonicalUrl = `${settings.domain}/${lang}/`;
    const altSkUrl = `${settings.domain}/sk/`;
    const altEnUrl = `${settings.domain}/en/`;
    const otherUrl = `${settings.domain}/${otherLang}/`;
    const cookieConsent = renderTemplate(applyConditionals(consentTpl, {
      is_sk: lang === "sk",
      is_en: lang === "en"
    }), { ga_id_attr: escapeHtml(settings.ga_id) });
    const themeToggle = applyConditionals(themeToggleTpl, {
      is_sk: lang === "sk",
      is_en: lang === "en"
    });
    const cookieSettingsLabel = lang === "sk" ? "Nastavenia cookies" : "Cookie settings";
    const privacyUrl = lang === "sk" ? "/sk/ochrana-sukromia/" : "/en/privacy/";
    const privacyLabel = lang === "sk" ? "Ochrana súkromia" : "Privacy notice";
    const privacyDescription = lang === "sk"
      ? "Informácie o ochrane súkromia, spracúvaní údajov a používaní cookies na tomto webe."
      : "Information about privacy, data processing, and the use of cookies on this website.";

    const projectsHtml = renderProjectRows(projects, featuredProjects, lang, i18n.project_detail_link, imageVariants);

    let html = applyConditionals(homeTpl, {
      is_sk: lang === "sk",
      is_en: lang === "en",
      has_social_image: Boolean(socialImageUrl),
      no_social_image: !socialImageUrl
    });

    html = renderTemplate(html, {
      lang,
      site_name: settings.site_name,
      domain: settings.domain,
      structured_data: structuredData,
      social_image_url: escapeHtml(socialImageUrl),
      social_image_alt: escapeHtml(settings.site_name),
      favicon_link: faviconLink,
      pwa_head: pwaHead,
      theme_toggle: themeToggle,
      cookie_consent: cookieConsent,
      cookie_settings_label: cookieSettingsLabel,
      privacy_url: privacyUrl,
      privacy_label: privacyLabel,
      email_encoded: encodeHtmlEntities(settings.contact.email),
      canonical_url: canonicalUrl,
      alt_sk_url: altSkUrl,
      alt_en_url: altEnUrl,
      default_url: `${settings.domain}/${settings.default_lang}/`,
      other_url: otherUrl,
      contact: settings.contact,
      i18n,
      i18n_attrs: Object.fromEntries(
        ["menu_open", "menu_close", "show_more", "show_less", "projects_shown_status"]
          .map((key) => [key, escapeHtml(i18n[key])])
      ),
      category_filters: categories.map((category) =>
        `<button type="button" class="filter-btn" data-filter="${escapeHtml(category.id)}" aria-pressed="false">${escapeHtml(category[`name_${lang}`])}</button>`
      ).join("\n                    "),
      projects_html: projectsHtml
    });

    writeFileEnsured(path.join(PUBLIC_DIR, lang, "index.html"), html);

    for (const p of projects) {
      const pCanonical = `${settings.domain}${projectPath(p, lang)}`;
      const pAltSk = `${settings.domain}${projectPath(p, "sk")}`;
      const pAltEn = `${settings.domain}${projectPath(p, "en")}`;
      const homeUrl = `/${lang}/`;
      const ogImage = p.previewImage
        ? new URL(getUploadedImageVariants(p.previewImage, imageVariants)?.jpeg || p.previewImage, `${settings.domain}/`).href
        : socialImageUrl;

      let pHtml = applyConditionals(projectTpl, {
        is_sk: lang === "sk",
        is_en: lang === "en",
        has_preview_image: Boolean(ogImage),
        no_preview_image: !ogImage
      });

      pHtml = renderTemplate(pHtml, {
        lang,
        site_name: settings.site_name,
        domain: settings.domain,
        favicon_link: faviconLink,
        pwa_head: pwaHead,
        theme_toggle: themeToggle,
        cookie_consent: cookieConsent,
        cookie_settings_label: cookieSettingsLabel,
        privacy_url: privacyUrl,
        privacy_label: privacyLabel,
        home_url: homeUrl,
        copy_code_label: escapeHtml(i18n.copy_code),
        copied_label: escapeHtml(i18n.copied),
        copy_failed_label: escapeHtml(i18n.copy_failed),
        canonical_url: pCanonical,
        alt_sk_url: pAltSk,
        alt_en_url: pAltEn,
        default_url: `${settings.domain}${projectPath(p, settings.default_lang)}`,
        project_title: p.title[lang],
        project_summary: p.summary[lang],
        og_image: escapeHtml(ogImage),
        og_image_alt: escapeHtml(p.previewImage ? p.title[lang] : settings.site_name),
        project_tags: p.tags,
        project_body_html: p.bodyHtml[lang],
        contact: settings.contact,
        i18n
      });

      const outFile = path.join(PUBLIC_DIR, projectPath(p, lang), "index.html");

      writeFileEnsured(outFile, pHtml);
    }

    const privacySk = `${settings.domain}/sk/ochrana-sukromia/`;
    const privacyEn = `${settings.domain}/en/privacy/`;
    const privacyHtml = renderTemplate(applyConditionals(privacyTpl, {
      is_sk: lang === "sk",
      is_en: lang === "en"
    }), {
      lang,
      site_name: escapeHtml(settings.site_name),
      favicon_link: faviconLink,
      pwa_head: pwaHead,
      theme_toggle: themeToggle,
      email_encoded: encodeHtmlEntities(settings.contact.email),
      privacy_label: privacyLabel,
      privacy_description: escapeHtml(privacyDescription),
      canonical_url: `${settings.domain}${privacyUrl}`,
      alt_sk_url: privacySk,
      alt_en_url: privacyEn,
      default_url: settings.default_lang === "sk" ? privacySk : privacyEn,
      footer_copyright: escapeHtml(i18n.footer_copyright),
      cookie_settings_label: cookieSettingsLabel,
      cookie_consent: cookieConsent
    });
    writeFileEnsured(path.join(PUBLIC_DIR, privacyUrl, "index.html"), privacyHtml);
  }

  const rootRedirect = `<!DOCTYPE html>
<html lang="${settings.default_lang}">
<head>
  <meta charset="UTF-8">
  <meta name="description" content="${escapeHtml(settings.i18n[settings.default_lang].page_description)}">
  <meta http-equiv="refresh" content="0; url=/${settings.default_lang}/">
  <link rel="canonical" href="${settings.domain}/${settings.default_lang}/">
  ${socialImageUrl ? `<meta property="og:type" content="website">
  <meta property="og:url" content="${escapeHtml(`${settings.domain}/${settings.default_lang}/`)}">
  <meta property="og:title" content="${escapeHtml(settings.i18n[settings.default_lang].page_title)}">
  <meta property="og:description" content="${escapeHtml(settings.i18n[settings.default_lang].page_description)}">
  <meta property="og:image" content="${escapeHtml(socialImageUrl)}">
  <meta property="og:image:alt" content="${escapeHtml(settings.site_name)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(settings.i18n[settings.default_lang].page_title)}">
  <meta name="twitter:description" content="${escapeHtml(settings.i18n[settings.default_lang].page_description)}">
  <meta name="twitter:image" content="${escapeHtml(socialImageUrl)}">` : ""}
  ${faviconLink}
  ${pwaHead}
  <title>${escapeHtml(settings.site_name)}</title>
</head>
<body>
  <p><a href="/sk/">Slovensky</a> · <a href="/en/">English</a></p>
</body>
</html>
`;
  writeFileEnsured(path.join(PUBLIC_DIR, "index.html"), rootRedirect);
  const notFoundTpl = fs.readFileSync(path.join(TEMPLATES_DIR, "404.html"), "utf8");
  writeFileEnsured(path.join(PUBLIC_DIR, "404.html"), renderTemplate(notFoundTpl, {
    site_name: escapeHtml(settings.site_name),
    favicon_link: faviconLink,
    pwa_head: pwaHead,
    theme_toggle: applyConditionals(themeToggleTpl, { is_sk: false, is_en: true })
  }));

  const sitemapUrls = [
    `${settings.domain}/sk/`,
    `${settings.domain}/en/`,
    ...projects.flatMap((p) => [
      `${settings.domain}${projectPath(p, "sk")}`,
      `${settings.domain}${projectPath(p, "en")}`
    ])
  ];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}
</urlset>
`;
  writeFileEnsured(path.join(PUBLIC_DIR, "sitemap.xml"), sitemapXml);

  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${settings.domain}/sitemap.xml
`;
  writeFileEnsured(path.join(PUBLIC_DIR, "robots.txt"), robotsTxt);
  await buildOfflineWorker();

  console.log(`Build dokončený (${projects.length} projektov -> public/).`);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
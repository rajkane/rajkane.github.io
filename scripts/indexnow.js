import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as yaml from "js-yaml";

const projectRoot = "content/projects";

function readProjectMetadata(projectId, revision) {
  const candidates = [
    `${projectRoot}/${projectId}.md`,
    `${projectRoot}/${projectId}/project.yml`
  ];
  for (const file of candidates) {
    try {
      const source = revision
        ? execFileSync("git", ["show", `${revision}:${file}`], { encoding: "utf8" })
        : fs.readFileSync(file, "utf8");
      if (file.endsWith(".md")) {
        const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
        return frontmatter ? yaml.load(frontmatter[1]) || {} : {};
      }
      return yaml.load(source) || {};
    } catch (error) {
      if (error.code === "ENOENT" || error.status === 128) continue;
      throw error;
    }
  }
  return null;
}

function projectUrls(projectId, metadata, origin) {
  const slug = (language) => {
    const value = metadata?.[`slug_${language}`];
    return value === undefined || value === null || value === "" ? projectId : value;
  };
  return [
    `${origin}/sk/projekty/${slug("sk")}/`,
    `${origin}/en/projects/${slug("en")}/`
  ];
}

function readSitemapUrls(sitemapPath) {
  const xml = fs.readFileSync(sitemapPath, "utf8");
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
}

export function selectChangedUrls({ changedFiles, allUrls, projectsById }) {
  const globalChange = changedFiles.some((file) => [
    "content/settings.yml",
    "scripts/build.js",
    "templates/project.html",
    "js/translations.js"
  ].includes(file) || file.startsWith("content/uploads/"));

  const homeUrls = allUrls.filter((url) => {
    const pathname = new URL(url).pathname;
    return pathname === "/sk/" || pathname === "/en/";
  });
  const selected = new Set(globalChange ? allUrls : []);
  for (const file of changedFiles) {
    if (file === "templates/home.html" || file === "content/categories.yml") {
      homeUrls.forEach((url) => selected.add(url));
      continue;
    }
    if (!file.startsWith(`${projectRoot}/`)) continue;
    const firstSegment = file.slice(projectRoot.length + 1).split("/")[0];
    const projectId = firstSegment.endsWith(".md")
      ? firstSegment.slice(0, -3)
      : firstSegment;
    homeUrls.forEach((url) => selected.add(url));
    (projectsById[projectId] || []).forEach((url) => selected.add(url));
  }
  return [...selected];
}

export function selectUrls({ submitAll, changedFiles, allUrls, projectsById }) {
  return submitAll
    ? [...new Set(allUrls)]
    : selectChangedUrls({ changedFiles, allUrls, projectsById });
}

function getChangedFiles(before, after) {
  if (!before || !after || /^0+$/.test(before)) return [];
  return execFileSync("git", [
    "diff", "--name-only", "--diff-filter=ACDMRTUXB", before, after
  ], { encoding: "utf8" }).trim().split("\n").filter(Boolean);
}

function main() {
  const outputPath = process.env.INDEXNOW_URL_FILE;
  if (!outputPath) throw new Error("INDEXNOW_URL_FILE must be set.");
  const sitemapPath = path.join("public", "sitemap.xml");
  const allUrls = readSitemapUrls(sitemapPath);
  let urls = [];

  if (process.env.EVENT_NAME === "workflow_dispatch") {
    urls = selectUrls({
      submitAll: process.env.SUBMIT_ALL === "true",
      changedFiles: [],
      allUrls,
      projectsById: {}
    });
  } else if (process.env.EVENT_NAME === "push") {
    const before = process.env.BEFORE_SHA || "";
    const after = process.env.HEAD_SHA || "";
    const changedFiles = getChangedFiles(before, after);
    const origin = new URL(allUrls[0]).origin;
    const projectsById = {};
    for (const file of changedFiles) {
      if (!file.startsWith(`${projectRoot}/`)) continue;
      const firstSegment = file.slice(projectRoot.length + 1).split("/")[0];
      const projectId = firstSegment.endsWith(".md")
        ? firstSegment.slice(0, -3)
        : firstSegment;
      const projectMetadata = [
        readProjectMetadata(projectId),
        readProjectMetadata(projectId, before)
      ].filter(Boolean);
      projectsById[projectId] = projectMetadata.flatMap((metadata) =>
        projectUrls(projectId, metadata, origin));
    }
    urls = selectUrls({ changedFiles, allUrls, projectsById });
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify([...new Set(urls)]));
  console.log(`Prepared ${new Set(urls).size} IndexNow URL(s).`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main();
}

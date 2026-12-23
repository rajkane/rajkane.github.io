import assert from "node:assert/strict";
import { test } from "node:test";
import { selectUrls } from "../scripts/indexnow.js";

const homeUrls = ["https://dtorac.dev/sk/", "https://dtorac.dev/en/"];
const projectUrls = [
  "https://dtorac.dev/sk/projekty/meteor-station/",
  "https://dtorac.dev/en/projects/meteor-station/"
];
const otherProjectUrls = [
  "https://dtorac.dev/sk/projekty/interaktivny-atlas-oblohy/",
  "https://dtorac.dev/en/projects/interaktivny-atlas-oblohy/"
];
const allUrls = [...homeUrls, ...projectUrls, ...otherProjectUrls];

test("IndexNow can select all sitemap URLs for initial submission", () => {
  assert.deepEqual(
    selectUrls({ submitAll: true, changedFiles: [], allUrls, projectsById: {} }),
    allUrls
  );
});

test("IndexNow selects home and changed project URLs without unrelated pages", () => {
  assert.deepEqual(
    selectUrls({
      submitAll: false,
      changedFiles: ["content/projects/meteor-station.md"],
      allUrls,
      projectsById: { "meteor-station": projectUrls }
    }),
    [...homeUrls, ...projectUrls]
  );
  assert.deepEqual(
    selectUrls({
      submitAll: false,
      changedFiles: ["README.md"],
      allUrls,
      projectsById: {}
    }),
    []
  );
});

test("site-wide content changes select the sitemap URLs", () => {
  assert.deepEqual(
    selectUrls({
      submitAll: false,
      changedFiles: ["templates/project.html"],
      allUrls,
      projectsById: {}
    }),
    allUrls
  );
});

test("category changes select both home pages", () => {
  assert.deepEqual(
    selectUrls({ submitAll: false, changedFiles: ["content/categories.yml"], allUrls, projectsById: {} }),
    homeUrls
  );
});

test("removed projects are announced even though they are no longer in the sitemap", () => {
  const removedProjectUrls = [
    "https://dtorac.dev/sk/projekty/removed-project/",
    "https://dtorac.dev/en/projects/removed-project/"
  ];
  assert.deepEqual(
    selectUrls({
      submitAll: false,
      changedFiles: ["content/projects/removed-project.md"],
      allUrls,
      projectsById: { "removed-project": removedProjectUrls }
    }),
    [...homeUrls, ...removedProjectUrls]
  );
});

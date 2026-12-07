#!/usr/bin/env node

// Smoke for docs.mdkg.dev, the Starlight site in docs/. It builds the docs
// once per docs profile the smoke manifest declares (the default build last,
// so docs/dist is left in its canonical state) and checks the noindex and
// draft-banner policy of each, then checks the sidebar's pages, the
// redirects, the synced content and the internal links on the default build.

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const {
  NODE_CMD,
  NPM_CMD,
  assert,
  assertExists,
  assertNoHighRiskMarkers,
  readText,
  repoRoot,
  run,
  walkFiles,
} = require("./mdkg-dev-smoke-utils");
const { assertDependencyTreesReady } = require("./dependency-boundary");

const DOCS = "https://docs.mdkg.dev";
const docsRoot = path.join(repoRoot, "docs");
const contentRoot = path.join(docsRoot, "src", "content", "docs");
const dist = path.join(docsRoot, "dist");
const PROFILE_ENV_KEYS = ["VERCEL", "VERCEL_ENV", "PUBLIC_MDKG_PREVIEW_NOINDEX", "PUBLIC_MDKG_RELEASE_PREVIEW"];

// The sidebar groups in docs/astro.config.mjs, in order, with the two nested
// groups (Running agents, Commands) in place.
const SIDEBAR_GROUPS = [
  "Start here",
  "Concepts",
  "Coding agents",
  "Running agents",
  "Advanced",
  "Upgrade",
  "Reference",
  "Commands",
  "Project",
];
const RUNNING_AGENTS = [
  "agents/running",
  "agents/running/execution",
  "agents/running/accounts-and-environment",
  "agents/running/inspecting",
  "agents/running/waking",
  "agents/running/hooks",
  "agents/running/troubleshooting",
  "agents/running/codex-mail-receiver",
];
const REDIRECTS = {
  "/start-here/stability/": "/start-here/release-status/",
  "/agents/skills/": "/agents/connect/#skills",
};
const FORBIDDEN = [
  { label: "public alpha", pattern: /public alpha/i },
  { label: "Omni", pattern: /\bomni\b/i },
  { label: "ochatr", pattern: /ochatr/i },
  { label: "a private account name", pattern: /nickreames/i },
  // PyPI serves 0.7.7: the temporary 0.7.6 lag note must not come back.
  { label: "the stale PyPI lag note", pattern: /PyPI (is )?still (on|serves) 0\.7\.5/i },
];
const DRAFT_BANNER = "Draft docs, not published.";

function buildDocs(env) {
  assertDependencyTreesReady(repoRoot, "repository");
  run(NPM_CMD, ["--prefix", "docs", "run", "build"], { env });
}

function profileEnv(profile) {
  // Blank every profile key first so an inherited value can't change a build.
  return { ...Object.fromEntries(PROFILE_ENV_KEYS.map((key) => [key, ""])), ...profile.env };
}

function routeFile(route) {
  const clean = route.split("#")[0].replace(/^\/|\/$/g, "");
  return path.join(dist, clean, "index.html");
}

function slugSource(slug) {
  const direct = path.join(contentRoot, `${slug || "index"}.md`);
  return fs.existsSync(direct) ? direct : path.join(contentRoot, slug, "index.md");
}

function isRedirectStub(html) {
  return html.startsWith("<!doctype html><title>Redirecting to:");
}

function builtPages() {
  return walkFiles(dist).filter((file) => file.endsWith(".html") && !file.startsWith(path.join(dist, "_astro")));
}

async function noindexExpectation(profile, draft) {
  const { projectPublicRelease } = await import(pathToFileURL(path.join(repoRoot, "release", "public-release.mjs")).href);
  const manifest = JSON.parse(readText(path.join(repoRoot, "release", "public-release.json")));
  const pkg = JSON.parse(readText(path.join(repoRoot, "package.json")));
  const siteNoindex = projectPublicRelease({ manifest, packageVersion: pkg.version, env: profile.env }).site_noindex;
  if (profile.env.VERCEL_ENV === "preview") {
    assert(siteNoindex, `docs profile ${profile.id} must project to noindex`);
  }
  // docs/astro.config.mjs and src/pages/robots.txt.ts: DOCS_DRAFT || site_noindex.
  return draft || siteNoindex;
}

function assertProfilePolicy(label, noindex, draft, sourceCommit) {
  const robots = readText(path.join(dist, "robots.txt"));
  assert(robots.includes(noindex ? "Disallow: /" : "Allow: /"), `${label}: robots.txt must ${noindex ? "disallow" : "allow"} crawling`);
  assert(robots.includes(`Sitemap: ${DOCS}/sitemap-index.xml`), `${label}: robots.txt missing sitemap`);
  let pages = 0;
  for (const file of builtPages()) {
    const html = readText(file);
    if (isRedirectStub(html)) continue;
    pages += 1;
    const rel = path.relative(dist, file);
    const robotsMeta = html.includes('<meta name="robots" content="noindex, nofollow"/>');
    assert(robotsMeta === noindex, `${label}: ${rel} ${noindex ? "must" : "must not"} carry the noindex robots meta`);
    if (rel === "404.html") continue;
    const banner = html.includes(DRAFT_BANNER);
    assert(banner === draft, `${label}: ${rel} ${draft ? "must" : "must not"} show the draft banner`);
    if (draft) {
      assert(html.includes(`>${sourceCommit}</code>`), `${label}: ${rel} draft banner must name ${sourceCommit}`);
    }
  }
  assert(pages >= 80, `${label}: only ${pages} docs pages built`);
}

function sidebarSlugs(config) {
  return [...config.matchAll(/\bslug:\s*"([^"]*)"/g)].map((match) => match[1]);
}

function assertSidebar(config) {
  const labels = [...config.matchAll(/label:\s*"([^"]+)",\s*(?:collapsed:\s*\w+,\s*)?items:/g)].map((match) => match[1]);
  assert(
    JSON.stringify(labels) === JSON.stringify(SIDEBAR_GROUPS),
    `docs sidebar groups must be ${SIDEBAR_GROUPS.join(", ")}; got ${labels.join(", ")}`,
  );
  const slugs = sidebarSlugs(config);
  assert(slugs.length >= 30, `docs sidebar names only ${slugs.length} pages`);
  for (const slug of RUNNING_AGENTS) {
    assert(slugs.includes(slug), `docs sidebar missing Running agents page ${slug}`);
  }
  assert(slugs.filter((slug) => slug.startsWith("agents/running")).length === RUNNING_AGENTS.length, "Running agents must have exactly 8 pages");
  for (const slug of slugs) {
    assertExists(slugSource(slug));
    const built = path.join(dist, slug, "index.html");
    assertExists(built);
    const html = readText(built);
    assert(!isRedirectStub(html), `sidebar page ${slug || "/"} is a redirect stub`);
    const h1s = (html.match(/<h1[\s>]/g) || []).length;
    assert(h1s === 1, `sidebar page ${slug || "/"} must render one h1, got ${h1s}`);
  }

  // Reference > Commands is autogenerated from reference/commands.
  assert(config.includes('autogenerate: { directory: "reference/commands" }'), "docs sidebar must autogenerate Reference > Commands");
  const commandPages = fs.readdirSync(path.join(contentRoot, "reference", "commands")).filter((name) => name.endsWith(".md"));
  assert(commandPages.length >= 40, `only ${commandPages.length} command reference pages`);
  for (const name of commandPages) {
    const slug = `reference/commands/${name === "index.md" ? "" : name.replace(/\.md$/, "")}`;
    assertExists(path.join(dist, slug, "index.html"));
  }
  return slugs.length + commandPages.length;
}

function assertRedirects(config) {
  for (const [from, to] of Object.entries(REDIRECTS)) {
    assert(config.includes(`"${from}": "${to}"`), `docs/astro.config.mjs missing redirect ${from} -> ${to}`);
    const file = routeFile(from);
    assertExists(file);
    const html = readText(file);
    assert(isRedirectStub(html), `${from} must be a redirect stub`);
    assert(html.includes(`<meta http-equiv="refresh" content="0;url=${to}">`), `${from} must refresh to ${to}`);
    assert(html.includes('<meta name="robots" content="noindex">'), `${from} must be noindex`);
    assert(html.includes(`<link rel="canonical" href="${DOCS}${to}">`), `${from} canonical must be ${DOCS}${to}`);
    assertExists(routeFile(to));
  }
}

// The current release's facts on release-status: a stale page fails here,
// not only a broken one.
function assertReleaseStatus() {
  const html = readText(routeFile("/start-here/release-status/"));
  const text = html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
  for (const expected of ["0.7.7 is the current release", "schema 9+msg5", "coord.sqlite.pre-7+msg5-to-9+msg5.sqlite"]) {
    assert(text.includes(expected), `/start-here/release-status/ must say "${expected}"`);
  }
  for (const anchor of ["upgrading-from-076", "coming-from-075", "going-back-to-076", "known-issues-in-075"]) {
    assert(html.includes(`id="${anchor}"`), `/start-here/release-status/ must keep the #${anchor} anchor`);
  }
}

function assertContent() {
  for (const file of walkFiles(contentRoot)) {
    const text = readText(file);
    for (const { label, pattern } of FORBIDDEN) {
      assert(!pattern.test(text), `${path.relative(repoRoot, file)} contains ${label}`);
    }
  }
  for (const file of builtPages()) {
    const html = readText(file);
    for (const { label, pattern } of FORBIDDEN) {
      assert(!pattern.test(html), `${path.relative(repoRoot, file)} contains ${label}`);
    }
  }
}

async function main() {
  const releaseManifestPath = path.join(repoRoot, "release", "public-release.json");
  const releaseManifestBefore = fs.readFileSync(releaseManifestPath);

  const sync = JSON.parse(readText(path.join(contentRoot, "_sync.json")));
  assert(typeof sync.source_commit === "string" && /^[0-9a-f]{7,40}$/.test(sync.source_commit), "docs/src/content/docs/_sync.json must name a source_commit");
  const { DOCS_DRAFT } = await import(pathToFileURL(path.join(docsRoot, "src", "data", "draft.mjs")).href);
  assert(typeof DOCS_DRAFT === "boolean", "docs/src/data/draft.mjs must export a boolean DOCS_DRAFT");

  const config = readText(path.join(docsRoot, "astro.config.mjs"));
  assert(config.includes(`site: "${DOCS}"`), `docs/astro.config.mjs must set site to ${DOCS}`);
  assert(config.includes("DOCS_DRAFT || publicRelease.site_noindex"), "docs noindex must follow DOCS_DRAFT || site_noindex");

  const manifest = JSON.parse(readText(path.join(repoRoot, "scripts", "smoke-manifest.json")));
  const profiles = manifest.profiles.docs;
  const defaultProfile = profiles.find((profile) => profile.id === "default");
  assert(defaultProfile && Object.keys(defaultProfile.env).length === 0, "smoke manifest must declare an empty default docs profile");
  for (const profile of [...profiles.filter((item) => item !== defaultProfile), defaultProfile]) {
    buildDocs(profileEnv(profile));
    assertProfilePolicy(`docs:${profile.id}`, await noindexExpectation(profile, DOCS_DRAFT), DOCS_DRAFT, sync.source_commit);
  }

  // docs/dist now holds the default build.
  const pageCount = assertSidebar(config);
  assertRedirects(config);
  assertContent();
  assertReleaseStatus();
  assertNoHighRiskMarkers([path.join(docsRoot, "src"), dist]);
  const links = run(NODE_CMD, [path.join(docsRoot, "scripts", "check-links.mjs"), dist]).stdout.split("\n").pop();

  const releaseManifestAfter = fs.readFileSync(releaseManifestPath);
  assert(
    crypto.createHash("sha256").update(releaseManifestBefore).digest("hex") ===
      crypto.createHash("sha256").update(releaseManifestAfter).digest("hex"),
    "docs builds changed release/public-release.json",
  );

  console.log(
    `mdkg-dev docs smoke passed: ${profiles.length} profiles (${profiles.map((profile) => profile.id).join(", ")}); ` +
      `${pageCount} sidebar pages; draft=${DOCS_DRAFT} at ${sync.source_commit}; links: ${links}`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

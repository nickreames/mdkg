#!/usr/bin/env node

// Smoke for mdkg.dev, the marketing site in mdkg-dev/ (the home page, a
// not-found page and the release announcements). It builds the
// site once per mdkg-dev profile the smoke manifest declares (the default
// build last, so mdkg-dev/dist is left in its canonical state), checks the
// robots policy of each, and checks the page, its redirects, metadata, social
// card, llms files and links on the default build.

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const {
  NODE_CMD,
  assert,
  assertExists,
  assertNoHighRiskMarkers,
  buildSite,
  readText,
  repoRoot,
  run,
  walkFiles,
} = require("./mdkg-dev-smoke-utils");

const SITE = "https://mdkg.dev";
const DOCS = "https://docs.mdkg.dev";
const H1 = "Shared memory and traffic control for coding agents.";
const SOCIAL_CARD = `${SITE}/social-card.png`;
const PROFILE_ENV_KEYS = ["VERCEL", "VERCEL_ENV", "PUBLIC_MDKG_PREVIEW_NOINDEX", "PUBLIC_MDKG_RELEASE_PREVIEW"];

// Old pages and where they went; vercel.json carries the same redirects as
// permanent ones (both with and without the trailing slash).
const REDIRECTS = {
  "/docs": `${DOCS}/`,
  "/quickstart": `${DOCS}/start-here/quickstart/`,
  "/trust": `${DOCS}/start-here/security/`,
  "/alpha": `${DOCS}/start-here/release-status/`,
  "/upgrade": `${DOCS}/upgrade/from-0-6/`,
  "/demos": "/",
};
// The 0.6-era demo routes the static build still emits stubs for; vercel.json
// catches every other /demo/ path with /demo/:path*.
const DEMO_STUBS = ["/demo/1", "/demo/1/output", "/demo/2", "/demo/2/output", "/demo/3", "/demo/3/output"];

const ANNOUNCEMENTS = ["/announcements/0-7-7/", "/announcements/0-7-6/", "/announcements/0-7-5/"];

const HARNESSES = [
  { name: "Claude Code", mcp: "claude" },
  { name: "Codex", mcp: "codex" },
  { name: "OpenCode", mcp: "opencode" },
  // mdkg writes no MCP config for Antigravity: its row must run exactly this.
  { name: "Antigravity", mcp: null, command: "mdkg install --enable agents-md,skills:.agents/skills   # Antigravity (agy)" },
];

const FORBIDDEN = [
  { label: "public alpha", pattern: /public alpha/i },
  { label: "Omni", pattern: /\bomni\b/i },
  { label: "ochatr", pattern: /ochatr/i },
  { label: "nickreames", pattern: /nickreames/i },
  { label: 'target="_blank"', pattern: /target=["']?_blank/i },
  // PyPI serves 0.7.7: the temporary 0.7.6 lag note must not come back.
  { label: "the stale PyPI lag note", pattern: /PyPI (is )?still (on|serves) 0\.7\.5/i },
];

function decode(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

function textOf(html) {
  return decode(html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<[^>]+>/g, ""));
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)')`, "i"));
  return match ? decode(match[1] ?? match[2]) : undefined;
}

function metaContent(html, key, value) {
  const tags = [...html.matchAll(/<meta\b[^>]*>/gi)].map((match) => match[0]);
  return tags.filter((tag) => attr(tag, key) === value).map((tag) => attr(tag, "content"));
}

function oneMeta(html, key, value, label) {
  const values = metaContent(html, key, value);
  assert(values.length === 1, `${label}: expected one ${key}="${value}" meta, got ${values.length}`);
  return values[0];
}

function stubPath(dist, route) {
  return path.join(dist, route.replace(/^\//, ""), "index.html");
}

function absolute(target) {
  return target.startsWith("/") ? `${SITE}${target}` : target;
}

function assertRedirectStub(dist, route, target) {
  const file = stubPath(dist, route);
  assertExists(file);
  const html = readText(file);
  const label = `redirect stub ${route}/`;
  assert(html.length < 1000, `${label} is ${html.length} bytes; a deleted page must be only a redirect stub`);
  assert(!/<(main|h1|nav|footer|section|article)\b/i.test(html), `${label} must not render page content`);
  assert(html.includes(`<meta http-equiv="refresh" content="0;url=${target}">`), `${label} must refresh to ${target}`);
  assert(html.includes('<meta name="robots" content="noindex">'), `${label} must be noindex`);
  assert(html.includes(`<link rel="canonical" href="${absolute(target)}">`), `${label} canonical must be ${absolute(target)}`);
  assert(html.includes(`<a href="${target}">`), `${label} must link to ${target}`);
}

function readPngSize(file) {
  const bytes = fs.readFileSync(file);
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert(bytes.length > 33 && bytes.subarray(0, 8).equals(signature), `${file} is not a PNG`);
  assert(bytes.subarray(12, 16).toString("latin1") === "IHDR", `${file} does not start with an IHDR chunk`);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

function profileEnv(profile) {
  // Blank every profile key first so an inherited value can't change a build.
  return { ...Object.fromEntries(PROFILE_ENV_KEYS.map((key) => [key, ""])), ...profile.env };
}

async function expectedNoindex(profile) {
  const { projectPublicRelease } = await import(pathToFileURL(path.join(repoRoot, "release", "public-release.mjs")).href);
  const manifest = JSON.parse(readText(path.join(repoRoot, "release", "public-release.json")));
  const pkg = JSON.parse(readText(path.join(repoRoot, "package.json")));
  const projected = projectPublicRelease({ manifest, packageVersion: pkg.version, env: profile.env }).site_noindex;
  // Whatever the release state, a deployment preview is never indexable.
  if (profile.env.VERCEL_ENV === "preview" || profile.env.PUBLIC_MDKG_PREVIEW_NOINDEX === "1") {
    assert(projected, `profile ${profile.id} must project to noindex`);
  }
  return projected;
}

function assertRobotsPolicy(dist, noindex, label) {
  const home = readText(path.join(dist, "index.html"));
  const expected = noindex ? "noindex, nofollow" : "index, follow";
  assert(oneMeta(home, "name", "robots", label) === expected, `${label}: homepage robots must be "${expected}"`);
  const robots = readText(path.join(dist, "robots.txt"));
  assert(robots.includes("User-agent: *"), `${label}: robots.txt missing user-agent`);
  assert(robots.includes(noindex ? "Disallow: /" : "Allow: /"), `${label}: robots.txt must ${noindex ? "disallow" : "allow"} crawling`);
  assert(robots.includes(`Sitemap: ${SITE}/sitemap.xml`), `${label}: robots.txt missing sitemap`);
  for (const file of walkFiles(path.join(dist, "announcements")).filter((item) => item.endsWith(".html"))) {
    assert(
      oneMeta(readText(file), "name", "robots", label) === expected,
      `${label}: announcement ${path.relative(dist, file)} robots must be "${expected}"`,
    );
  }
}

// Every runnable block has a Copy button that starts hidden and copies
// exactly the text shown, without the "$ " prompt. Every <pre> on the page
// must be one of those blocks or sit in a recorded transcript (a
// figure.terminal), so a block added without a Copy button fails here.
function assertCopyControls(html, label) {
  const commandLines = [...html.matchAll(/<span class="command"[^>]*>([\s\S]*?)<\/span><\/code><\/pre><button\b([^>]*)>/g)].map((match) => ({
    command: textOf(match[1]),
    button: match[2],
  }));
  const buttons = [...html.matchAll(/<button\b[^>]*>/g)].filter((match) => /class="copy"/.test(match[0]));
  assert(commandLines.length > 0, `${label} has no command lines`);
  assert(buttons.length === commandLines.length, `${label} has ${buttons.length} Copy buttons for ${commandLines.length} command lines`);
  const labels = new Set();
  for (const { command, button } of commandLines) {
    assert(/\shidden(?=[\s>=]|$)/.test(button), `Copy button for "${command}" must start hidden`);
    assert(attr(button, "data-copy") === command, `Copy button data-copy must equal its command "${command}", got "${attr(button, "data-copy")}"`);
    assert(!/^\$\s/.test(command), `Copy must leave out the prompt: "${command}"`);
    const name = attr(button, "aria-label");
    assert(name, `Copy button for "${command}" missing an aria-label`);
    assert(!labels.has(name), `${label} has two Copy buttons labelled "${name}"`);
    labels.add(name);
  }
  const pres = [...html.matchAll(/<pre\b/g)].length;
  const transcripts = [...html.matchAll(/<figure class="terminal"[\s\S]*?<\/figure>/g)];
  const transcriptPres = transcripts.reduce((sum, match) => sum + [...match[0].matchAll(/<pre\b/g)].length, 0);
  assert(
    pres === commandLines.length + transcriptPres,
    `${label} has ${pres} <pre> blocks but ${commandLines.length} with a Copy button and ${transcriptPres} in transcripts: every runnable block needs a Copy button`,
  );
  return commandLines;
}

function assertHomepage(dist) {
  const home = readText(path.join(dist, "index.html"));
  const label = "homepage";

  const h1s = [...home.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((match) => textOf(match[1]).trim());
  assert(h1s.length === 1, `${label} must render exactly one h1, got ${h1s.length}`);
  assert(h1s[0] === H1, `${label} h1 must be "${H1}", got "${h1s[0]}"`);
  assert(textOf(home).includes("Pre-1.0"), `${label} must say Pre-1.0`);

  // Head metadata.
  assert(home.includes('<html lang="en"'), `${label} missing html lang`);
  assert(oneMeta(home, "name", "viewport", label).includes("width=device-width"), `${label} missing viewport meta`);
  assert(/<title>[^<]{10,}<\/title>/.test(home), `${label} missing a useful title`);
  assert(home.includes(`<link rel="canonical" href="${SITE}/">`), `${label} canonical must be ${SITE}/`);
  const description = oneMeta(home, "name", "description", label);
  assert(description.length >= 50 && description.length <= 300, `${label} meta description should be 50-300 characters`);
  assert(oneMeta(home, "property", "og:description", label) === description, `${label} og:description must match the meta description`);
  assert(oneMeta(home, "name", "twitter:description", label) === description, `${label} twitter:description must match the meta description`);
  assert(oneMeta(home, "property", "og:url", label) === `${SITE}/`, `${label} og:url must be ${SITE}/`);
  assert(oneMeta(home, "property", "og:title", label), `${label} missing og:title`);
  assert(oneMeta(home, "name", "twitter:card", label) === "summary_large_image", `${label} twitter card must be summary_large_image`);
  assert(oneMeta(home, "property", "og:image", label) === SOCIAL_CARD, `${label} og:image must be ${SOCIAL_CARD}`);
  assert(oneMeta(home, "name", "twitter:image", label) === SOCIAL_CARD, `${label} twitter:image must be ${SOCIAL_CARD}`);
  assert(oneMeta(home, "property", "og:image:alt", label), `${label} missing og:image:alt`);
  assert(oneMeta(home, "name", "twitter:image:alt", label), `${label} missing twitter:image:alt`);
  const themeTags = [...home.matchAll(/<meta\b[^>]*>/gi)].map((match) => match[0]).filter((tag) => attr(tag, "name") === "theme-color");
  const themeMedia = themeTags.map((tag) => attr(tag, "media")).sort();
  assert(
    JSON.stringify(themeMedia) === JSON.stringify(["(prefers-color-scheme: dark)", "(prefers-color-scheme: light)"]),
    `${label} needs one light and one dark theme-color meta, got ${JSON.stringify(themeMedia)}`,
  );
  assert(themeTags.every((tag) => /^#[0-9a-f]{6}$/i.test(attr(tag, "content") || "")), `${label} theme-color values must be hex colors`);

  const jsonLd = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert(jsonLd, `${label} missing JSON-LD`);
  const structured = JSON.parse(jsonLd[1]);
  assert(structured["@type"] === "SoftwareApplication", `${label} JSON-LD type must be SoftwareApplication`);
  assert(structured.url === SITE, `${label} JSON-LD url must be ${SITE}`);
  assert(!Object.hasOwn(structured, "softwareVersion"), `${label} JSON-LD must not name a version; the registries are the source for that`);

  // Landmarks and the main navigation.
  for (const landmark of ["<main", "<nav", "<footer"]) {
    assert(home.includes(landmark), `${label} missing ${landmark}> landmark`);
  }
  const nav = home.match(/<nav\b[^>]*aria-label="Main"[^>]*>([\s\S]*?)<\/nav>/);
  assert(nav, `${label} missing the main navigation`);
  const navLinks = [...nav[1].matchAll(/<ul\b[\s\S]*?<\/ul>/g)]
    .flatMap((list) => [...list[0].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)])
    .map((match) => ({ label: textOf(match[2]).trim(), href: attr(match[0], "href") }));
  assert(
    JSON.stringify(navLinks) === JSON.stringify([
      { label: "Quickstart", href: `${DOCS}/start-here/quickstart/` },
      { label: "Docs", href: `${DOCS}/` },
      { label: "GitHub", href: "https://github.com/mdkg-dev/mdkg" },
    ]),
    `${label} nav links must be Quickstart, Docs, GitHub; got ${JSON.stringify(navLinks)}`,
  );

  // The claim transcript.
  const terminal = home.match(/<figure class="terminal"[\s\S]*?<\/figure>/);
  assert(terminal, `${label} missing the claim transcript`);
  const transcript = textOf(terminal[0]);
  for (const expected of ["coord.lease_held", "holder: ada"]) {
    assert(transcript.includes(expected), `${label} claim transcript missing ${expected}`);
  }

  // Every runnable block: install channels, interface examples, harness rows.
  const commandLines = assertCopyControls(home, label);
  const copied = commandLines.map((line) => line.command);
  for (const expected of ["mdkg claim src/parser.rs --json", "cargo add mdkg-api"]) {
    assert(copied.includes(expected), `${label} interface example "${expected}" needs a Copy button`);
  }
  const mcpRequest = copied.find((command) => command.startsWith("{"));
  assert(mcpRequest, `${label} MCP request needs a Copy button`);
  assert(JSON.parse(mcpRequest).method === "tools/call", `${label} MCP request must copy as JSON`);
  assert(copied.some((command) => command.startsWith("curl --unix-socket")), `${label} HTTP example needs a Copy button`);

  // The footer links the release announcement.
  const footer = home.match(/<footer\b[\s\S]*?<\/footer>/);
  assert(footer, `${label} missing the footer`);
  for (const route of ANNOUNCEMENTS) {
    assert(footer[0].includes(`href="${route}"`), `${label} footer must link ${route}`);
  }

  // The harness rows.
  const rows = [...home.matchAll(/<span class="harness-name"[^>]*>([^<]+)<\/span>[\s\S]*?<button\b([^>]*)>/g)].map((match) => ({
    name: decode(match[1]).trim(),
    command: attr(match[2], "data-copy"),
  }));
  assert(
    JSON.stringify(rows.map((row) => row.name)) === JSON.stringify(HARNESSES.map((harness) => harness.name)),
    `${label} harness rows must be ${HARNESSES.map((harness) => harness.name).join(", ")}; got ${rows.map((row) => row.name).join(", ")}`,
  );
  for (const [index, harness] of HARNESSES.entries()) {
    const expected = harness.mcp ? `mdkg install --enable agents-md,mcp:${harness.mcp}` : harness.command;
    assert(
      rows[index].command === expected || (harness.mcp && rows[index].command.startsWith(`${expected},`)),
      `${harness.name} row must run ${expected}; got ${rows[index].command}`,
    );
  }

  // Links and images every reader can use.
  for (const match of home.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
    const href = attr(match[0], "href") || "";
    assert(href && href !== "#" && !/^(javascript|file):/i.test(href), `${label} has an unusable link: ${match[0]}`);
    assert(!/localhost|127\.0\.0\.1/.test(href), `${label} links to a local URL: ${href}`);
    assert(textOf(match[2]).trim() || attr(match[0], "aria-label"), `${label} has a link without text: ${href}`);
  }
  for (const match of home.matchAll(/<img\b[^>]*>/g)) {
    assert(attr(match[0], "alt") !== undefined, `${label} has an image without alt text`);
  }
}

function assertAnnouncements(dist) {
  for (const route of ANNOUNCEMENTS) {
    const file = path.join(dist, route.replace(/^\//, ""), "index.html");
    assertExists(file);
    const html = readText(file);
    const label = `announcement ${route}`;
    assert([...html.matchAll(/<h1\b/g)].length === 1, `${label} must render exactly one h1`);
    assert(html.includes(`<link rel="canonical" href="${SITE}${route}">`), `${label} canonical must be ${SITE}${route}`);
    assert(oneMeta(html, "property", "og:type", label) === "article", `${label} og:type must be article`);
    const copied = assertCopyControls(html, label).map((line) => line.command);
    for (const expected of ["mdkg --version", "mdkg install", "mdkg doctor"]) {
      assert(copied.includes(expected), `${label} upgrade command "${expected}" needs a Copy button`);
    }
  }

  // The current release's facts: a stale page fails here, not only a broken one.
  const current = readText(path.join(dist, "announcements", "0-7-7", "index.html"));
  const text = textOf(current).replace(/\s+/g, " ");
  for (const expected of ["schema 9+msg5", "coord.sqlite.pre-8+msg5-to-9+msg5.sqlite", "a 0.7.6 doctor reports the store as newer than its build"]) {
    assert(text.includes(expected), `announcement /announcements/0-7-7/ must say "${expected}"`);
  }
  const installer = "https://github.com/mdkg-dev/mdkg/releases/download/v0.7.7/mdkg-installer.sh";
  assert(
    assertCopyControls(current, "announcement /announcements/0-7-7/").some((line) => line.command.includes(installer)),
    `announcement /announcements/0-7-7/ must pin the shell installer to ${installer}`,
  );
  assert(
    current.includes('href="https://docs.mdkg.dev/start-here/release-status/#coming-from-075"'),
    "announcement /announcements/0-7-7/ must link Coming from 0.7.5 to the docs' release-status#coming-from-075",
  );
}

// The not-found page: never indexed, and it leads home and to the docs.
function assertNotFound(dist) {
  const file = path.join(dist, "404.html");
  assertExists(file);
  const html = readText(file);
  const label = "404.html";
  assert(oneMeta(html, "name", "robots", label) === "noindex, nofollow", `${label} must be noindex, nofollow`);
  assert([...html.matchAll(/<h1\b/g)].length === 1, `${label} must render exactly one h1`);
  const main = html.match(/<main\b[\s\S]*?<\/main>/);
  assert(main, `${label} missing <main>`);
  const hrefs = [...main[0].matchAll(/<a\b[^>]*>/g)].map((match) => attr(match[0], "href"));
  assert(hrefs.includes("/"), `${label} must link to the home page`);
  assert(hrefs.includes(`${DOCS}/`), `${label} must link to the docs`);
  assert(!/rel="alternate"/.test(html), `${label} must not advertise an alternate version`);
}

function assertRedirects(dist) {
  for (const [route, target] of Object.entries(REDIRECTS)) {
    assertRedirectStub(dist, route, target);
  }
  for (const route of DEMO_STUBS) {
    assertRedirectStub(dist, route, "/");
  }

  const vercel = JSON.parse(readText(path.join(repoRoot, "mdkg-dev", "vercel.json")));
  const expected = [
    ...Object.entries(REDIRECTS).flatMap(([source, destination]) => [
      { source, destination },
      { source: `${source}/`, destination },
    ]),
    { source: "/demo/:path*", destination: "/" },
  ];
  const actual = (vercel.redirects || []).map(({ source, destination }) => ({ source, destination }));
  const key = (entry) => `${entry.source} -> ${entry.destination}`;
  assert(
    JSON.stringify(actual.map(key).sort()) === JSON.stringify(expected.map(key).sort()),
    `vercel.json redirects drifted from the static redirects:\n  expected ${expected.map(key).sort().join("\n           ")}\n  actual   ${actual.map(key).sort().join("\n           ")}`,
  );
  assert(vercel.redirects.every((entry) => entry.permanent === true), "every vercel.json redirect must be permanent");

  // Besides the home page, every HTML file is a redirect stub, the
  // not-found page (exactly 404.html) or a release announcement.
  const stubs = new Set([...Object.keys(REDIRECTS), ...DEMO_STUBS].map((route) => stubPath(dist, route)));
  for (const file of walkFiles(dist).filter((item) => item.endsWith(".html"))) {
    const rel = path.relative(dist, file).split(path.sep).join("/");
    if (rel === "index.html" || rel === "404.html" || stubs.has(file)) continue;
    assert(
      /^announcements\/[^/]+\/index\.html$/.test(rel),
      `unexpected page ${rel}: mdkg.dev is the home page, 404.html, announcements and redirect stubs`,
    );
  }
}

function assertSitemapLlmsAndCard(dist) {
  const sitemap = readText(path.join(dist, "sitemap.xml"));
  const locs = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1]);
  const expectedLocs = [`${SITE}/`, ...ANNOUNCEMENTS.map((route) => `${SITE}${route}`)];
  assert(
    JSON.stringify(locs) === JSON.stringify(expectedLocs),
    `sitemap.xml must list ${expectedLocs.join(", ")}; got ${locs.join(", ")}`,
  );
  assert(!sitemap.includes("vercel.app"), "sitemap must not name preview deployments");

  for (const name of ["llms.txt", "llms-full.txt"]) {
    const file = path.join(dist, name);
    assertExists(file);
    const text = readText(file);
    assert(text.trim().length > 200, `${name} is too short`);
    assert(!/public alpha/i.test(text), `${name} must not say "public alpha"`);
  }

  const card = path.join(dist, "social-card.png");
  assertExists(card);
  const { width, height } = readPngSize(card);
  assert(width === 1200 && height === 630, `social-card.png must be 1200x630, got ${width}x${height}`);
}

function assertForbiddenText(dist) {
  for (const file of walkFiles(dist).filter((item) => /\.(html|txt|xml|json|webmanifest)$/.test(item))) {
    const text = readText(file);
    for (const { label, pattern } of FORBIDDEN) {
      assert(!pattern.test(text), `${path.relative(dist, file)} contains ${label}`);
    }
  }
}

function checkLinks(dist) {
  const docsDist = path.join(repoRoot, "docs", "dist");
  const args = [path.join(repoRoot, "docs", "scripts", "check-links.mjs"), dist];
  const crossSite = fs.existsSync(path.join(docsDist, "index.html"));
  if (crossSite) {
    args.push("--also", `${DOCS}=${docsDist}`);
  }
  const result = run(NODE_CMD, args);
  return { crossSite, summary: result.stdout.split("\n").pop() };
}

async function main() {
  const releaseManifestPath = path.join(repoRoot, "release", "public-release.json");
  const releaseManifestBefore = fs.readFileSync(releaseManifestPath);
  const manifest = JSON.parse(readText(path.join(repoRoot, "scripts", "smoke-manifest.json")));
  const profiles = manifest.profiles["mdkg-dev"];
  const defaultProfile = profiles.find((profile) => profile.id === "default");
  assert(defaultProfile && Object.keys(defaultProfile.env).length === 0, "smoke manifest must declare an empty default mdkg-dev profile");
  const dist = path.join(repoRoot, "mdkg-dev", "dist");

  for (const profile of [...profiles.filter((item) => item !== defaultProfile), defaultProfile]) {
    buildSite(profileEnv(profile));
    assertRobotsPolicy(dist, await expectedNoindex(profile), `mdkg-dev:${profile.id}`);
  }

  // mdkg-dev/dist now holds the default build.
  assertHomepage(dist);
  assertRedirects(dist);
  assertNotFound(dist);
  assertAnnouncements(dist);
  assertSitemapLlmsAndCard(dist);
  assertForbiddenText(dist);
  assertNoHighRiskMarkers([path.join(repoRoot, "mdkg-dev", "src"), path.join(repoRoot, "mdkg-dev", "public"), dist]);
  const links = checkLinks(dist);

  const releaseManifestAfter = fs.readFileSync(releaseManifestPath);
  assert(
    crypto.createHash("sha256").update(releaseManifestBefore).digest("hex") ===
      crypto.createHash("sha256").update(releaseManifestAfter).digest("hex"),
    "mdkg-dev builds changed release/public-release.json",
  );

  console.log(
    `mdkg-dev site smoke passed: ${profiles.length} profiles (${profiles.map((profile) => profile.id).join(", ")}); ` +
      `links: ${links.summary}${links.crossSite ? " (docs links checked against docs/dist)" : " (docs/dist absent: docs links not checked)"}`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

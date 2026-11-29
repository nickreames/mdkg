#!/usr/bin/env node
// Check the internal links of a built site: every href and src that points
// into the site must name a built file, and every #anchor an id on that page.
// No network.
//
//   node scripts/check-links.mjs <dist> [--also <origin>=<dist>]...
//
// --also checks links to another site's origin against that site's build,
// e.g. --also https://docs.mdkg.dev=../docs/dist from the marketing site.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const argv = process.argv.slice(2);
const roots = new Map(); // origin ("" for the site itself) -> dist
let dist = null;
for (let i = 0; i < argv.length; i += 1) {
  if (argv[i] === "--also") {
    const [origin, path] = argv[++i].split(/=(.*)/s);
    roots.set(origin.replace(/\/$/, ""), resolve(path));
  } else dist = resolve(argv[i]);
}
if (!dist) {
  console.error("usage: check-links.mjs <dist> [--also <origin>=<dist>]...");
  process.exit(2);
}
roots.set("", dist);

function htmlFiles(dir, found = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) htmlFiles(path, found);
    else if (entry.name.endsWith(".html")) found.push(path);
  }
  return found;
}

const idCache = new Map();
function ids(file) {
  if (!idCache.has(file)) {
    const found = new Set();
    for (const match of readFileSync(file, "utf8").matchAll(/\s(?:id|name)="([^"]+)"/g)) found.add(match[1]);
    idCache.set(file, found);
  }
  return idCache.get(file);
}

function target(root, path) {
  const clean = decodeURIComponent(path);
  const direct = join(root, clean);
  if (existsSync(direct) && statSync(direct).isFile()) return direct;
  const index = join(root, clean, "index.html");
  if (existsSync(index)) return index;
  const html = join(root, `${clean.replace(/\/$/, "")}.html`);
  return existsSync(html) ? html : null;
}

const problems = [];
let checked = 0;
for (const file of htmlFiles(dist)) {
  const page = `/${file.slice(dist.length + 1)}`;
  const html = readFileSync(file, "utf8");
  for (const match of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    const raw = match[1].replace(/&amp;/g, "&");
    if (raw === "" || /^(mailto:|data:|javascript:|tel:)/.test(raw)) continue;
    let origin = "";
    let rest = raw;
    const absolute = /^(https?:\/\/[^/#?]+)(.*)$/.exec(raw);
    if (absolute) {
      if (!roots.has(absolute[1])) continue; // another site: not checked
      origin = absolute[1];
      rest = absolute[2] || "/";
    } else if (raw.startsWith("//")) continue;
    const [pathAndQuery, anchor] = rest.split("#");
    const path = pathAndQuery.split("?")[0];
    checked += 1;
    let found = file;
    if (path !== "") {
      const base = origin === "" && !path.startsWith("/") ? join(page, "..", path) : path;
      found = target(roots.get(origin), base);
      if (!found) {
        problems.push(`${page}: ${raw} -> no such page`);
        continue;
      }
    }
    if (anchor && found.endsWith(".html") && !ids(found).has(decodeURIComponent(anchor))) {
      problems.push(`${page}: ${raw} -> no such anchor`);
    }
  }
}

for (const problem of problems) console.log(problem);
console.log(`${checked} internal links checked, ${problems.length} broken`);
process.exit(problems.length ? 1 : 0);

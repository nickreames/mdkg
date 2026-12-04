import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { loadPublicReleaseProjection } from "../release/public-release.mjs";
import { DOCS_DRAFT } from "./src/data/draft.mjs";

const publicRelease = loadPublicReleaseProjection({ env: process.env });

// The pages under src/content/docs are generated from mdkg's own docs by
// scripts/sync-mdkg-docs.mjs, at the commit src/content/docs/_sync.json
// names. DOCS_DRAFT (src/data/draft.mjs) marks that commit as unreleased.
const noindex = DOCS_DRAFT || publicRelease.site_noindex;

export default defineConfig({
  site: "https://docs.mdkg.dev",
  output: "static",
  redirects: {
    "/start-here/stability/": "/start-here/release-status/",
    "/agents/skills/": "/agents/connect/#skills",
  },
  integrations: [
    starlight({
      title: "mdkg docs",
      description: "Documentation for mdkg: shared memory and traffic control for coding agents, in one git repository.",
      customCss: ["./src/styles/release.css"],
      head: [
        ...(noindex ? [{ tag: "meta", attrs: { name: "robots", content: "noindex, nofollow" } }] : []),
        // mdkg.dev's social card, so a shared docs link looks like the same product.
        { tag: "meta", attrs: { property: "og:image", content: "https://mdkg.dev/social-card.png" } },
        { tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
        { tag: "meta", attrs: { property: "og:image:height", content: "630" } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
        { tag: "meta", attrs: { name: "twitter:image", content: "https://mdkg.dev/social-card.png" } },
      ],
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/mdkg-dev/mdkg",
        },
      ],
      components: {
        Banner: "./src/components/Banner.astro",
        SiteTitle: "./src/components/SiteTitle.astro",
        MobileMenuFooter: "./src/components/MobileMenuFooter.astro",
      },
      sidebar: [
        {
          label: "Start here",
          items: [
            { label: "Overview", slug: "" },
            { label: "Install", slug: "start-here/install" },
            { label: "Quickstart", slug: "start-here/quickstart" },
            { label: "Connect an agent", slug: "agents/connect" },
            { label: "Troubleshooting", slug: "start-here/troubleshooting" },
            { label: "Security and limits", slug: "start-here/security" },
            { label: "Release status", slug: "start-here/release-status" },
          ],
        },
        {
          label: "Concepts",
          items: [
            { label: "Interfaces", slug: "concepts/interfaces" },
            { label: "Two planes", slug: "concepts/two-planes" },
            { label: "Ids and handles", slug: "concepts/ids-and-handles" },
            { label: "Claims, statuses and the log", slug: "concepts/coordination" },
            { label: "Agents, channels and mail", slug: "concepts/agents" },
            { label: "Search, graph walks and packs", slug: "concepts/search-and-packs" },
            { label: "Following local events", slug: "concepts/events" },
            { label: "Git and the graph ref", slug: "concepts/git-and-the-graph-ref" },
          ],
        },
        {
          label: "Coding agents",
          items: [
            { label: "MCP tools", slug: "agents/mcp-tools" },
            {
              label: "Running agents",
              collapsed: true,
              items: [
                { label: "Overview", slug: "agents/running" },
                { label: "Execution and permissions", slug: "agents/running/execution" },
                { label: "Accounts and the turn's environment", slug: "agents/running/accounts-and-environment" },
                { label: "Inspecting configuration and reads", slug: "agents/running/inspecting" },
                { label: "Waking agents", slug: "agents/running/waking" },
                { label: "Agent hooks", slug: "agents/running/hooks" },
                { label: "Troubleshooting and limits", slug: "agents/running/troubleshooting" },
                { label: "Interactive Codex mail receiver", slug: "agents/running/codex-mail-receiver" },
              ],
            },
            { label: "Agent definitions", slug: "agents/definitions" },
          ],
        },
        {
          label: "Advanced",
          items: [
            { label: "Review receipts", slug: "agents/review-receipts" },
            { label: "Finding severity", slug: "agents/finding-severity" },
            { label: "Delegated decisions", slug: "agents/delegated-decisions" },
          ],
        },
        {
          label: "Upgrade",
          items: [
            { label: "Upgrading from 0.7.5", link: "/start-here/release-status/#upgrading-from-075" },
            { label: "Migrating from 0.6", slug: "upgrade/from-0-6" },
          ],
        },
        {
          label: "Reference",
          items: [
            { label: "File format 0.7", slug: "reference/format" },
            { label: "The local API: mdkg serve", slug: "reference/local-api" },
            { label: "Configuration keys", slug: "reference/config-keys" },
            { label: "API v1 (draft)", slug: "reference/api-v1" },
            {
              label: "Commands",
              collapsed: true,
              items: [{ autogenerate: { directory: "reference/commands" } }],
            },
          ],
        },
        {
          label: "Project",
          items: [{ label: "Changelog", slug: "project/changelog" }],
        },
      ],
    }),
  ],
});

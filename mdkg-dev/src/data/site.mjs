// One place for the links and release facts the page repeats.
// Every value here has a row in ../../CLAIMS.md.

export const docsUrl = String(
  import.meta.env.PUBLIC_MDKG_DOCS_URL || "https://docs.mdkg.dev"
).replace(/\/$/, "");

export const links = {
  github: "https://github.com/mdkg-dev/mdkg",
  docs: `${docsUrl}/`,
  docsInstall: `${docsUrl}/start-here/install/`,
  docsQuickstart: `${docsUrl}/start-here/quickstart/`,
  docsSecurity: `${docsUrl}/start-here/security/`,
  docsStatus: `${docsUrl}/start-here/release-status/`,
  docsTroubleshooting: `${docsUrl}/start-here/troubleshooting/`,
  docsAgents: `${docsUrl}/agents/connect/`,
  docsMcpTools: `${docsUrl}/agents/mcp-tools/`,
  docsMcpActor: `${docsUrl}/agents/mcp-tools/#who-the-server-acts-as`,
  docsClaims: `${docsUrl}/concepts/coordination/#claims-and-leases`,
  docsMigrate: `${docsUrl}/upgrade/from-0-6/`,
  docsCommands: `${docsUrl}/reference/commands/`,
  docsInterfaces: `${docsUrl}/concepts/interfaces/`,
  docsLocalApi: `${docsUrl}/reference/local-api/`,
  docsChangelog: `${docsUrl}/project/changelog/`
};

// The release line the site describes. No page states a patch version as
// "latest": the registries are the source for that.
export const release = {
  status: "Pre-1.0",
  platforms: "macOS and Linux",
  license: "MIT"
};

// Temporary: PyPI still serves 0.7.5 while every other channel serves 0.7.6.
// Set to null once PyPI serves 0.7.6; every PyPI note below and in the 0.7.6
// announcement reads this one constant. See CLAIMS.md ("PyPI lags").
export const pypiLag = {
  install: "PyPI is still on 0.7.5; 0.7.6 follows in a patch release.",
  upgrade: "PyPI still serves 0.7.5; 0.7.6 follows in a patch release. Use another channel to upgrade now."
};

// Every install channel, as mdkg's docs/install.md:7-14 gives them at v0.7.5
// (unchanged at 0.7.6).
// `note` is trusted HTML written here (it holds <code> spans).
export const installChannels = [
  { id: "homebrew", label: "Homebrew", command: "brew install mdkg-dev/tap/mdkg", note: "Needs Homebrew." },
  { id: "npm", label: "npm", command: "npm install --global mdkg", note: "Needs Node's npm." },
  {
    id: "shell",
    label: "Shell",
    command:
      "curl --proto '=https' --tlsv1.2 -LsSf https://github.com/mdkg-dev/mdkg/releases/latest/download/mdkg-installer.sh | sh",
    note: "The installer script, for macOS and Linux."
  },
  { id: "cargo", label: "Cargo", command: "cargo install mdkg --locked", note: "Needs a Rust toolchain; builds from source." },
  {
    id: "pypi",
    label: "PyPI",
    command: "pipx install mdkg",
    note: `Or <code>uv tool install mdkg</code>. On Linux, the PyPI build comes without FIDO2 person keys.${pypiLag ? ` ${pypiLag.install}` : ""}`
  }
];

// The first channel, and the rest, for llms.txt and llms-full.txt.
export const install = { command: installChannels[0].command };
export const otherInstalls = installChannels.slice(1).map(({ label, command }) => ({
  channel: label === "Shell" ? "Shell (macOS, Linux)" : label,
  command: label === "PyPI" ? `${command}, or uv tool install mdkg` : command,
  note: label === "PyPI" && pypiLag ? pypiLag.install : undefined
}));

// One row per harness. `note` (plain text) is for a harness that differs
// from the others. The Antigravity command and note are mdkg's README.md
// lines 116 and 107-109 at 0.7.6, word for word (the note without the
// Markdown code marks). There is no mcp:agy or hooks:agy target.
export const harnesses = [
  { name: "Claude Code", command: "mdkg install --enable agents-md,mcp:claude,skills:.claude/skills" },
  { name: "Codex", command: "mdkg install --enable agents-md,mcp:codex,skills:.agents/skills" },
  { name: "OpenCode", command: "mdkg install --enable agents-md,mcp:opencode,skills:.agents/skills" },
  {
    name: "Antigravity",
    command: "mdkg install --enable agents-md,skills:.agents/skills   # Antigravity (agy)",
    note: "Antigravity (agy) connects through AGENTS.md, the shared .agents/skills mirror, and the CLI or a hand-registered mdkg mcp server."
  }
];

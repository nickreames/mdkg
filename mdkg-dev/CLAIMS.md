# mdkg.dev claims ledger

Every factual claim on mdkg.dev, with the evidence it rests on. mdkg.dev
is the home page (`src/pages/index.astro`), the announcements, plus `llms.txt` and
`llms-full.txt`. The truth source is mdkg 0.7.5, the public v0.7.5 tag
(`e02915a4`). Evidence is `file:line` in that tree
(`git show v0.7.5:<path>` in a clone of mdkg-dev/mdkg), or the `--help` of
the 0.7.5 binary built from it.

Claims added or changed for 0.7.6 trace instead to the public v0.7.6 tag,
v0.7.6 (506c68f00fdf) (version 0.7.6 in Cargo.toml:8). Their evidence is
marked "(0.7.6)": CHANGELOG.md's "## 0.7.6" section (CHANGELOG.md:3-104),
README.md and the docs it names, in that tree (`git show v0.7.6:<path>` in
a clone of mdkg-dev/mdkg), or the GitHub Release v0.7.6 notes. The 0.7.5 rows were not re-run on 0.7.6; the
0.7.6 README.md and docs/install.md differ from 0.7.5 only where a 0.7.6 row
below says so.

Rules:

- Verify a claim against the source, never from memory. No page states a
  patch version as "latest": the registries are the source for that.
- A sentence with no evidence doesn't ship. Re-check this ledger against
  the released tree before publishing: line numbers move.
- `RELEASE_NOTES.md` is internal: the public repository has none at v0.7.5
  or v0.7.6. Nothing on the site rests on it.

Line numbers in the Where column date from 2026-11-27 and have moved
since; the section names are the stable reference.

Where: `I` is `src/pages/index.astro`, `L` is `src/pages/llms.txt.ts`,
`F` is `src/pages/llms-full.txt.ts`, `S` is `src/data/site.mjs`.

## Section 1: hero

| Claim | Where | Evidence | Status |
|---|---|---|---|
| Shared memory and traffic control for coding agents | I:69; L:9; F:11 | README.md:3 | ok |
| mdkg keeps goals and decisions as Markdown in Git, and lets Claude Code, Codex, OpenCode, Antigravity (agy) and people see who is working on what, so two don't take the same work | I:9-10 (lead, meta description, structured data); L:11; F:13 | README.md:5-8 (0.7.6) | ok, verbatim (code marks dropped). 0.7.6 added "Antigravity (`agy`)" |
| The five install commands: `brew install mdkg-dev/tap/mdkg`, `npm install --global mdkg`, the shell installer `curl --proto '=https' --tlsv1.2 -LsSf https://github.com/mdkg-dev/mdkg/releases/latest/download/mdkg-installer.sh \| sh`, `cargo install mdkg --locked`, `pipx install mdkg` (or `uv tool install mdkg`) | I:72 (InstallPicker); S:installChannels; L:31; F:39-40 | docs/install.md:7-11; README.md:44-48 | ok, verbatim |
| Each channel's prerequisite: Homebrew; Node's npm; Rust toolchain for Cargo; pipx or uv; the shell installer is for macOS and Linux | S:installChannels (notes) | docs/install.md:8, 13-14 | ok |
| On Linux, the PyPI build comes without FIDO2 person keys | S:installChannels (PyPI note) | docs/install.md:11 | ok, paraphrase of "(on Linux, without FIDO2 person keys)" |
| Cargo builds from source | S:installChannels (Cargo note) | `cargo install` compiles the crate; docs/install.md:14 ("a Rust toolchain for Cargo") | ok |
| Prebuilt for macOS (Apple silicon, Intel) and Linux (x86_64, arm64) | I:73 | docs/install.md:22-23 | ok (glibc and musl detail left to the Install page) |
| Needs Git 2.41 or later | I:73; F:41 | docs/install.md:25; README.md:49-50 | ok |
| Pre-1.0 · macOS and Linux · MIT | I:79; S:release; L:11; F:13 | README.md:9; LICENSE:1 | ok |
| The two-agent transcript (`--as ada claim`, `coord.lease_held`, `hint:`, `holder: ada`) | I:51-58; F:25-30 | README.md:27-32 | ok, character for character |
| Bob's claim exits with code 5 and names the holder | I:84; L:23; F:32 | README.md:35 (code 5); README.md:32 (`holder: ada`) | ok |
| An ordinary lease lasts two hours by default | I:84; L:24; F:33 | README.md:35-36; docs/concepts.md:269-270 | ok |
| Paths the config shares can have several holders | I:84; L:24; F:34 | README.md:36-37; docs/concepts.md:271 | ok |

## Section 2: knowledge and coordination

| Claim | Where | Evidence | Status |
|---|---|---|---|
| Knowledge: goals, decisions, designs, rules and skills, as Markdown in `.mdkg/`, committed with your code | I:97; L:17; F:17 | README.md:15 | ok |
| ... and reviewed | I:97 | docs/concepts.md:23 ("committed knowledge goes through commits and reviews") | ok |
| Tasks stay on this machine by default; shared work commits them too | I:97; L:17; F:17 | README.md:15; docs/concepts.md:34-43 | ok |
| Coordination: claims and leases, temporary statuses, mail and a hash-linked log of every change | I:101; L:18; F:18 | README.md:16; docs/concepts.md:435 | ok |
| In a SQLite store in the repository's git folder, never committed | I:101; L:18; F:18 | README.md:16; docs/concepts.md:22 (`.git/mdkg/`) | ok |
| So it never causes a merge conflict | I:101 | README.md:16 (never committed) | ok, inferred: a file git doesn't track can't conflict in a merge. Same reasoning as docs/concepts.md:728 for the index |
| Every worktree of the repository sees it | I:101; F:18 | docs/migrating-from-0.6.md:215 ("shared by all worktrees of a repository"); docs/concepts.md:40 | ok |
| Nothing has to run in the background or be hosted: the CLI opens the files and the store when a command needs them | I:104; L:19; F:19 | README.md:18-19; docs/concepts.md:25-26 | ok |
| `mdkg mcp`, an MCP server your harness starts, and `mdkg serve`, a local HTTP API, are optional | L:19; F:19 | README.md:19-21; docs/concepts.md:27-29 | ok |

## Section 3: interfaces

Each example was run against a 0.7.5 build (the last candidate's, whose docs and cited source are identical to v0.7.5) in a scratch repository on 2026-11-27 (CLI `claim --json`; `serve` with `curl --unix-socket` exactly as printed, 201 then 409 for a second actor; MCP `tools/call lease_claim` over stdio).

| Claim | Where | Evidence | Status |
|---|---|---|---|
| Each operation is written once, in the kernel, and every interface reaches it through the same registry | I:111; F (Interfaces) | crates/mdkg-api/src/lib.rs:1-3; crates/mdkg-api/Cargo.toml:4 | ok |
| Shared operations use the same kernel rules (a claim meets the same lease rules whichever way it arrives); each interface applies its own admission checks first; the CLI's `--json` and the HTTP API expose the JSON envelope, MCP wraps it in a tool result, Rust returns a typed `Report` | I (interfaces); F (Interfaces) | docs/serve.md "Requests" ("returns the same envelope as the CLI and MCP"); the three runs (same `mdkg.claim.v1` envelope and `coord.lease_held`); mdkg-api 0.7.5 src/lib.rs:82 (`pub use mdkg_ops::{... Report ...}`); the docs' Interfaces page ("a `Report` with the data and diagnostics") | ok. Replaces "the same JSON answer ... whichever way it arrives", which was wrong for Rust |
| CLI: commands with a schema accept `--json` and print the machine-readable envelope; example `mdkg claim src/parser.rs --json` | I (interfaces); F (Interfaces) | README.md:85-87; `mdkg claim --help` (`--json`); the run | ok |
| HTTP: leave `mdkg serve` running, set `SOCK` to the path it printed, then run the curl | I (interfaces, HTTP) | the docs' Interfaces page ("It prints the socket's path when it starts"); the run | ok |
| The quickstart creates, claims and finishes your first task | I (hero) | README.md:54-74; run on 0.7.5 on 2026-12-01 (`new task`, `claim`, `done`) | ok |
| MCP: the harness starts `mdkg mcp` over stdio and calls tools; `tools/call` `lease_claim` with `target` | I:34-36 | `mdkg mcp --help`; docs/connect.md:7-30; `tools/list` input schema; the run | ok |
| HTTP: `mdkg serve` answers API v1 (a draft) on a Unix socket, or on loopback with a token; the curl example | I:39-41 | `mdkg serve --help` ("The network API is still a draft", `--listen`); docs/serve.md "Requests" (`Mdkg-Actor`, `POST /v1/leases` is `claim`); the run | ok |
| Rust: the `mdkg-api` crate, published on crates.io with the binary; no stable API yet, a minor version may break it; `cargo add mdkg-api` | I (interfaces); F (Interfaces) | crates/mdkg-api/Cargo.toml:2-4 ("a minor version may break it"); docs/releasing.md:17 (library crates published to crates.io); the docs' Release status page ("published on crates.io with the") | ok |
| `mdkg serve` prints the socket's path when it starts | I (interfaces, HTTP) | the docs' Interfaces page ("It prints the socket's path when it starts"); `mdkg serve --help` (`--json`: "Print the start as one JSON envelope") | ok |

## Section 4: harnesses

| Claim | Where | Evidence | Status |
|---|---|---|---|
| Claude Code, Codex and OpenCode are equals, with built-in MCP, hook and skill projections; Antigravity (agy) connects through AGENTS.md, the shared .agents/skills mirror, and the CLI or a hand-registered mdkg mcp server | F (Connect an agent) | README.md:106-110 (0.7.6) | ok, verbatim (code marks dropped) |
| Heading "Connect your coding agents." | I (harnesses) | none needed: names no harness | ok (0.7.6, review F4). Was "Works with Claude Code, Codex and OpenCode"; an unqualified "Works with ... Antigravity" broadened the gated row |
| Enable the files each harness reads: an AGENTS.md block, its MCP config where mdkg writes one, and a mirror of the project's skills | I (harnesses) | docs/connect.md:13-17 (0.7.6: `agents-md`, `mcp:claude`, `mcp:codex`, `mcp:opencode`, `skills:<dir>`); README.md:109-110 (0.7.6) | ok (0.7.6). "where mdkg writes one" covers the Antigravity row |
| The three `mdkg install --enable agents-md,mcp:<harness>,skills:<dir>` lines | I (harnesses); S:harnesses; F (Connect an agent) | README.md:113-115 (0.7.6); docs/connect.md | ok |
| Antigravity row: `mdkg install --enable agents-md,skills:.agents/skills   # Antigravity (agy)`; note "Antigravity (agy) connects through AGENTS.md, the shared .agents/skills mirror, and the CLI or a hand-registered mdkg mcp server." | S:harnesses (command and note); rendered in I (harnesses row) and F (Connect an agent list) | README.md:116 (the install line, character for character), 107-109 (the note, word for word without code marks) (0.7.6); docs/connect.md:14 (0.7.6: only `mcp:claude`, `mcp:codex`, `mcp:opencode`) | ok (0.7.6). No `mcp:agy` or `hooks:agy` target is claimed |
| `mdkg mcp` serves the graph, leases and mail | F:71 | README.md:100 | ok |
| Core tools include show, search, next, lease_claim, lease_release, inbox and ack; `tools/list` names the full set | F:71 | README.md:100-102; docs/connect.md:44-52 | ok, labelled as examples |
| The MCP config the Claude Code, Codex and OpenCode install commands write starts `mdkg mcp` with no actor, so lease and mail tools refuse unless the server resolves an actor from the checkout: a location the launcher saved for an agent, a committed agent definition whose `cwd` or worktree maps to it, or the worktree pattern (an agent worktree `mdkg agents up` runs); `--as` in a hand-written config, or `MDKG_ACTOR`, names the agent | I (harnesses); F (Connect an agent) | docs/mcp-and-actors.md:12-28 (0.7.6: the resolution order), 34-39 (a definition's `cwd` maps an ordinary checkout); docs/connect.md:59-64 (0.7.6: no mapping, no actor; lease and mail tools need one) | ok (0.7.6, review F5). Scoped to the three MCP rows (review F4) |
| `--mcp-actor my-agent` on one of those three install commands writes `MDKG_ACTOR` into the generated `mcp:claude`, `mcp:codex` and `mcp:opencode` entries only, and later installs keep it; install rewrites the command and arguments, so a hand-edited `--as` there is replaced; for a hand-registered `mdkg mcp` server (such as Antigravity `agy`), set `MDKG_ACTOR` in the server environment or run `mdkg --as <name> mcp`; `--as` names the actor in a config written by hand | I (harnesses); F (Connect an agent) | README.md:119-123 (0.7.6); docs/mcp-and-actors.md:7-8, 121-130 (0.7.6); CHANGELOG.md:72-75 (0.7.6) | ok (0.7.6). Follows the final README wording |
| Mail bodies come from other agents, so mdkg labels them as untrusted data | I:143; L:26; F:71 | README.md:102-103; docs/connect.md:74-75 | ok |
| The AGENTS.md block and the mdkg-workflow skill ask agents to start with `msg inbox`, claim before any edit and use mdkg mail | F:73 | docs/agents.md:273-277 | ok |

## Section 5: limits

| Claim | Where | Evidence | Status |
|---|---|---|---|
| mdkg is Pre-1.0 | I:153; F:105 | docs/security.md:3; README.md:9 | ok |
| It serves one trust domain, with coordination on one machine | I:153; F:105 | docs/security.md:3-5 ("one trust domain ... with coordination on one machine") | ok |
| It has guard rails, not a sandbox | I:153; L:27; F:106 | docs/security.md:5 | ok |
| An agent runs as you, with your harness's permissions | I:153; L:27; F:106 | docs/security.md:30-31 | ok |
| Isolation needs a harness sandbox or a separate OS account | F:106 | docs/security.md:33-34 | ok |
| Windows isn't supported yet; use WSL | I:73; L:33; F:41, 107 | README.md:50 | ok |

## llms.txt and llms-full.txt only

| Claim | Where | Evidence | Status |
|---|---|---|---|
| Knowledge also holds task definitions and their final states | L:17; F:17 | README.md:15 | ok |
| A claim takes a lease on a task, a file or a folder | L:23; F:23 | README.md:23 | ok |
| `mdkg renew` extends a lease; a session-held lease lasts until the session releases it or ends | L:24; F:33-34 | README.md:36-38 | ok |
| An expired lease blocks nobody; a lease doesn't stop an editor or process writing the file | F:33, 35 | docs/concepts.md:270-274 | ok |
| `--json` on a command with a schema prints one envelope with stable diagnostic codes; `mdkg schema` lists those commands; a following command prints one per page | L:25; F:90 | README.md:85-87 | ok, replaces the old "any command" wording |
| mdkg needs Git 2.41 or later | F:41 | README.md:49-50 | ok |
| The quick start commands and their preconditions | F (Quick start) | README.md:55-76 (0.7.6) | ok (0.7.6), the two blocks character for character. 0.7.6 changed the first paragraph (start on the branch where completed work lands) and `--status todo` to `--status backlog`: an active `todo` task now needs EARS sections (CHANGELOG.md:33-36) |
| The lines are safe to run again: `--request-id` makes a rerun find the same task | F:52 | README.md:64-65; CHANGELOG.md:108-109; `mdkg new --help` (`--request-id`) | ok |
| `--body-file` gives the task its body (`-` reads stdin); `claim` refuses a template-placeholder body; `mdkg doctor` checks the setup | F:61 | README.md:76-79; CHANGELOG.md:148-150; `mdkg new --help` (`--body-file`) | ok |
| Commands take an id, a unique prefix of one, or words from the title | F:63 | README.md:81-83 | ok |
| The common commands by area | F:94-99 | README.md:110-117 | ok |
| Trust domain: one person, or a small team who trust each other | F:105 | docs/security.md:3-5 | ok |

## Deleted pages

`/quickstart/`, `/trust/`, `/alpha/` (the old /alpha/ page), `/upgrade/`,
`/demos/` and `/demo/*` were deleted on 2026-11-26. Their claims moved to
the docs or were dropped. Redirects (`vercel.json`, `astro.config.mjs`):
`/quickstart/` to docs `/start-here/quickstart/`, `/trust/` to
`/start-here/security/`, `/alpha/` to `/start-here/release-status/`,
`/upgrade/` to `/upgrade/from-0-6/`, `/demos/` and `/demo/*` to `/`.

## 0.7.5 announcement

`/announcements/0-7-5/`. Indexable, linked from the footer and listed in
the sitemap. Evidence is CHANGELOG.md's "## 0.7.5" section at `e02915a4`
(CHANGELOG.md:3-219). The release date, install commands and notes link come from the v0.7.5
GitHub Release.

| Claim | Evidence | Status |
|---|---|---|
| Version 0.7.5 | CHANGELOG.md:3; Cargo.toml:8; `mdkg --version` | ok. Was a placeholder |
| The CLI, MCP and HTTP share one dispatcher; kernel operations in `mdkg-api`, launcher operations in `mdkg-run`; moved operations keep their names, routes and schema ids | CHANGELOG.md:79-83 | ok. Fixed 2026-11-27: "same table" and an unqualified "same names" were not in CHANGELOG |
| More git reads in process (intro); ref, history and changed-path reads run in process on supported repositories | CHANGELOG.md:130-131 | ok. Fixed 2026-11-27: was "reads git in process" |
| `agents status`, `config show`, `msg inbox --limit 50`, `goal next`: 18, 8, 16, 4 git processes to zero, on the scale fixture | CHANGELOG.md:127-129 | ok, a measurement |
| `events wait` waits for queue, mail or review activity after a cursor; named mail watches resume | CHANGELOG.md:88-90 | ok |
| Idle supervisors wait for events in process | CHANGELOG.md:136 | ok |
| `session` and `queue` commands; session-held leases belong to the session | CHANGELOG.md:86-88 | ok |
| More review receipt tools (intro) | CHANGELOG.md:91-96; 0.7.4 already had review receipts (CHANGELOG.md:272-278) | ok. Fixed 2026-11-27: was "adds review receipts" |
| An untaken review can be withdrawn and passed on in one transaction; `review rounds`; `entry finding` and `entry complete` | CHANGELOG.md:91-95 | ok |
| `new --request-id` retries return the original node; `--body-file` makes a task ready to claim in one line | CHANGELOG.md:108-109, 148-152 | ok, new bullet |
| `mdkg batch` applies several node edits in one commit | CHANGELOG.md:98-99 | ok |
| `source` tracks files pinned in other repositories | CHANGELOG.md:99 | ok |
| `mdkg guard` checks crate dependencies, process launches, timers, git process budgets; temporary exceptions name an owner and expiry, permanent ones a reason | CHANGELOG.md:141-144 | ok |
| Store schema 5 to 7; the first writable open saves `coord.sqlite.pre-5+msg5-to-7+msg5.sqlite` (numbered if taken); mail stays at 5, `doctor` shows `schema 7+msg5`; older builds refuse it; going back with `store snapshots` and `store restore` discards later writes | CHANGELOG.md:10-20 | ok. Store-copy name was a placeholder |
| Going back to 0.7.4 also removes the merge driver: `git config --remove-section merge.mdkg-node`, the `merge=mdkg-node` line in `.mdkg/.gitattributes`, switch builds, 0.7.4's `install` puts back its hooks, commit; `install --undo` leaves the store and reverts earlier installs | docs/HANDWRITTEN.md, start-here/troubleshooting.md (Going back to 0.7.4): checked in scratch with the published 0.7.4 and 0.7.5 builds | ok. Replaces the earlier "needs `mdkg install --undo` first" line, which was wrong |
| Replace every binary that shares the store; a 0.7.4 process refuses mail writes after the upgrade | CHANGELOG.md:21-23 | ok |
| Source builds upgrade unmanaged stores; 0.7.4 then refuses them; mark development stores managed | CHANGELOG.md:26-31 | ok, new bullet |
| Run `mdkg install` again: hooks and the node merge driver; pre-commit and pre-push stop git on a rejected or unfinished check | CHANGELOG.md:23-25, 35-37 | ok |
| The 0.6 aliases (`task start`, `task update`, `task done`, `goal claim`, `checkpoint new`) are gone, now unknown commands | CHANGELOG.md:61-65; docs/migrating-from-0.6.md:482-493 | ok |
| Default cap of two code review rounds per node, `coordination.reviews.round_cap`; verification rounds don't count | CHANGELOG.md:46-48 | ok. Moved to the upgrade list, where CHANGELOG puts it |
| `done` checks the landing: a merge commit, or a fast-forward to a reviewed head whose first round started from main; `entry landing` | CHANGELOG.md:49-51 | ok |
| `mdkg affected` is withdrawn, with its route, operation and schema | CHANGELOG.md:67-69 | ok |
| A new task starts a fresh session; a claim during a turn starts work next turn; transient failures retry with backoff; `session: resume`, `retry: none` | CHANGELOG.md:40-43 | ok |
| After upgrading: `mdkg --version`, `mdkg install`, `mdkg doctor` | CHANGELOG.md:14, 23-24 | ok |
| Released 2026-11-29 (UTC) | the v0.7.5 GitHub Release | ok |
| Install: `brew install mdkg-dev/tap/mdkg`, `npm install --global mdkg`, `pipx install mdkg`, `cargo install mdkg --locked`, the v0.7.5 shell installer | `docs/install.md:7-14`; the GitHub Release notes' install table | ok: published on every channel |
| Full notes at the v0.7.5 GitHub Release; known issues on Release status | the v0.7.5 release notes | ok |

## 0.7.6 announcement

`/announcements/0-7-6/`. Indexable, linked from the footer (before the
0.7.5 link) and listed in the sitemap, `llms.txt` and `llms-full.txt`. The
0.7.5 announcement stays, and links forward to it. Evidence is CHANGELOG.md's
"## 0.7.6" section at v0.7.6 (506c68f00fdf)
(CHANGELOG.md:3-104). The
contributor tool `mdkg-xtask fast-check` is left out: the site doesn't
cover contributor tooling.

| Claim | Evidence | Status |
|---|---|---|
| Version 0.7.6 | v0.7.6 (506c68f00fdf):CHANGELOG.md:3; v0.7.6 (506c68f00fdf):Cargo.toml:8 | ok |
| New graphs live on `refs/heads/mdkg-sync`; `refs/heads/mdkg-graph` graphs keep working with no end date; a configured `mdkg.graph.ref` is kept | CHANGELOG.md:7-9; docs/git-graph.md:33-35 | ok |
| In a fresh clone, `mdkg install --setup local\|personal\|professional` (with `--graph-remote <name>` for `professional`) adopts either graph branch when it is the only one found: local branches, plus branches fetched from the graph remote for `personal` and `professional`; a plain `mdkg install` keeps checkout mode; if both exist within that scope, install stops and asks you to set `mdkg.graph.ref` | CHANGELOG.md:9-15; README.md:94-98; docs/git-graph.md:119-133, 150-156 | ok (review F2, then the final text). Follows the final CHANGELOG wording, which replaced the site's own scoping |
| Store schema 7 to 8; the first writable open that can upgrade it saves `coord.sqlite.pre-7+msg5-to-8+msg5.sqlite` first (numbered if taken); with `MDKG_REFUSE_STORE_UPGRADE` set to anything but empty or `0`, no process upgrades the store, even with `--allow-store-upgrade`; mail tables stay at 5, `doctor` shows `schema 8+msg5`; earlier builds refuse a schema 8 store; replace every binary sharing the store first | CHANGELOG.md:16-28 | ok (0.7.6). The `MDKG_REFUSE_STORE_UPGRADE` sentence is new in the final text (CHANGELOG.md:22-24) |
| Going back: stop every process using the store; with 0.7.6, `mdkg store snapshots` then `mdkg store restore <snapshot>`, which drops writes made after the upgrade, such as mail received on 0.7.6; switch back to 0.7.5 before reopening the store | CHANGELOG.md:28-32; GitHub Release v0.7.6 notes (lines 26-30 of the saved body, the same text) | ok. Narrowed to the public CHANGELOG: the list of processes to stop (commands, MCP servers, supervisors, `serve`) and "before any writable 0.7.6 open" rested on the internal RELEASE_NOTES.md and were dropped |
| Creating, saving or validating an active task node (not `done`, `archived`, `backlog`) checks it for EARS requirements, `Out of scope` and `Done when`, and rejects unfilled template lines; `--legacy` refuses without a committed baseline, and `validate` ignores the baseline without `--legacy`; `legacy task:` warnings | CHANGELOG.md:33-42 | ok. Narrowed to the public CHANGELOG: the command names `new`, `node save` and `validate` rested on the internal RELEASE_NOTES.md and were dropped |
| Migration steps: `mdkg validate --emit-baseline <starting-commit>` reports the baseline and writes no file; save the approved JSON as `.mdkg/ears-baseline.json` and commit it; then `mdkg validate --legacy` | docs/concepts.md:236-239; crates/mdkg-cli/tests/format07.rs:213-229 (`--legacy` fails first; `--emit-baseline` leaves no `.mdkg/ears-baseline.json`; it passes after the baseline is committed) | ok (review F3). Was "generate and commit ... with `--emit-baseline`", which read as if the command wrote the file |
| `mdkg skills add mdkg-workflow --replace` updates the bundled skill to 0.7.6 and replaces project additions in `.mdkg/skills/mdkg-workflow/SKILL.md` (re-apply them); then `mdkg install`, with `--mcp-actor <name>` if needed | CHANGELOG.md:43-48 | ok |
| Each named mail watch is owned by one waiter (intro: "so each named mail watch has one owner") | CHANGELOG.md:16-19, 63-65 | ok |
| Remote peer reach (intro and bullet): `mdkg machine join` verifies `status` for a graph over a configured command transport, then writes `machine.id` and `reach.<graph_id>` to machine-local config so commands and MCP tools route to the owning machine's store over `serve --stdio`; with `--peer` naming an already-enrolled hub peer, it also checks the hub attests that peer, the required features and this build's store schema; machine enrolment commands aren't built and refuse with `api.unsupported`; peer-bound hub requests bind remote operations and routed hooks to enrolled peers | CHANGELOG.md:52-62; docs/serve.md:243-246 (routing happens; attestation is checked when `--peer` names a peer) | ok (0.7.6). Was "enrolls and attests peer machines", which the final text corrects. Says nothing about machines sharing one store (see the blocked phrases) |
| Fenced named mail watches: per-watch lease, attempts recorded, repeatedly failing deliveries parked outside active waits | CHANGELOG.md:63-65 | ok |
| `mdkg store snapshot` captures a consistent coordinator store copy; `mdkg store verify` checks one | CHANGELOG.md:66-68 | ok |
| `mdkg handover` publishes checkpoints and mails the next orchestrator a dated start pack; `mdkg orient` reads that pack, or renders current context and work | docs/commands.md:3775-3780 (`handover`), 3850-3865 (`orient`); CHANGELOG.md:69-71 | ok (review F6). Was attributed to both commands jointly |
| `mdkg mcp` reports its resolved actor and its source; `install --mcp-actor <name>` writes the actor into generated MCP configs | CHANGELOG.md:72-75; docs/mcp-and-actors.md:3-8 | ok |
| Wake and mail hardening: missed wake-ups counted and reported (`EACCES`/`EPERM`), broadcast wake notifications, `armed_for_secs` on `msg.wait`, HTTP delivery receipts serialized with mail acknowledgements | CHANGELOG.md:82-87 | ok, a subset |
| The public export scanner detects hex, Base64, wrapped Base64 and delimited entry-name encodings; its personal-name exemption for the pairing test vector is gone; private host references scrubbed from shipped crates and guard configs | CHANGELOG.md:88-94 (0.7.6) | ok (review F7), a subset. Re-sourced to the public CHANGELOG: "detects personal names encoded in ..." rested on the internal RELEASE_NOTES.md, so the scope now comes from the CHANGELOG's own words (the scanner's personal-name exemption) |
| After upgrading: `mdkg --version` (must print 0.7.6 before going on), `mdkg skills add mdkg-workflow --replace`, `mdkg install`, `mdkg doctor` (shows `schema 8+msg5`) | CHANGELOG.md:25, 43-48; docs/releasing.md:411-412, 424-425 (each channel "must print the new version") | ok (review F1: the version check gates the refresh) |
| The install commands are for a machine without mdkg; on a machine with 0.7.5, update through the channel it was installed with, replace every binary sharing the store, and check `mdkg --version` prints 0.7.6 first, since a 0.7.5 binary would refresh as 0.7.5 | docs/releasing.md:411-420 (the five commands, "on a clean machine or container"); CHANGELOG.md:27-28 (replace all binaries sharing a store) | ok (review F1). The 0.7.6 sources give no per-channel upgrade command, so the page names none |
| Install: `brew install mdkg-dev/tap/mdkg`, `npm install --global mdkg`, `pipx install mdkg`, `cargo install mdkg --locked`, the v0.7.6 shell installer (`releases/download/v0.7.6/mdkg-installer.sh`) | docs/install.md:7-14 (0.7.6, commands unchanged from 0.7.5); the v0.7.6 path follows the v0.7.5 release's layout; checked 2026-12-04T02:14Z: npm `mdkg` latest 0.7.6, crates.io `mdkg` max_version 0.7.6, the v0.7.6 GitHub Release and its `mdkg-installer.sh` return 200 | ok, except PyPI (next row) |
| PyPI lags (temporary): the 0.7.6 page's PyPI line says "PyPI still serves 0.7.5; 0.7.6 follows in a patch release. Use another channel to upgrade now."; the install picker's PyPI note and the `llms-full.txt` PyPI line say "PyPI is still on 0.7.5; 0.7.6 follows in a patch release." | S:pypiLag (one constant), rendered in S:installChannels (PyPI note, I via InstallPicker), S:otherInstalls (F Install) and the 0.7.6 announcement's `installs` | PyPI JSON API checked 2026-12-04T02:14Z: latest 0.7.5 | temporary. Names no cause and no date. Remove when PyPI serves 0.7.6: set `pypiLag` to null in src/data/site.mjs and delete this row |
| Released 2026-12-03 (the page's one `date` constant, used for the visible date and `article:published_time`) | not yet: the date the 0.7.6 source was cut | set at publish (review F8, deferred): change the constant to the v0.7.6 GitHub Release date |
| Full notes at the v0.7.6 GitHub Release | not yet published | to check before publishing |

## Not verified

None of these is stated as fact on the page.

| Item | Why | What the site does |
|---|---|---|
| The latest published version | No registry access | No page names a "latest" version |
| That `github.com/mdkg-dev/mdkg`, the Homebrew tap and the registries are live and public | Network | Links and commands follow README.md:44-48; check each resolves before publishing |
| That `docs.mdkg.dev` serves the docs slugs the page links to (`/start-here/install/`, `/start-here/quickstart/`, `/start-here/security/`, `/start-here/release-status/`, `/start-here/troubleshooting/`, `/agents/connect/`, `/concepts/interfaces/`, `/reference/commands/`, `/reference/local-api/`, `/upgrade/from-0-6/`, `/concepts/coordination/#claims-and-leases`) | Built by the docs site in the same change | Check the built link graph before publishing |

## Blocked public claim phrases

Do not publish copy that implies:

- mdkg is hosted, has accounts, or keeps a cloud index
- mdkg has "no server" or "no daemon" without qualification: `mdkg serve` and `mdkg mcp` are optional servers
- mdkg sandboxes or isolates agents, or is a security boundary
- the MCP server is read-only (that was 0.6), or that its short tool list is the whole set
- `--json` gives one envelope for every command
- a refused claim stops anyone writing the file
- comprehensive secret scanning, DLP or policy enforcement
- Windows support, person keys, or several machines sharing one ledger
- a stable HTTP API or stable Rust crates
- 0.7.5 or 0.7.6 is released, before it is
- one harness featured over the others: Claude Code, Codex, OpenCode and Antigravity are parallel rows
- an Antigravity MCP or hooks install target (`mcp:agy`, `hooks:agy`), or Antigravity support beyond `AGENTS.md`, the shared `.agents/skills` mirror, and the CLI or a hand-registered `mdkg mcp` server
- that `mdkg machine join` lets several machines share one store or ledger

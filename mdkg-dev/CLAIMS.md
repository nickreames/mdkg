# mdkg.dev claims ledger

Every factual claim on mdkg.dev, with the evidence it rests on. mdkg.dev
is one page (`src/pages/index.astro`), plus `llms.txt` and
`llms-full.txt`. The truth source is mdkg 0.7.5, the public v0.7.5 tag
(`e02915a4`). Evidence is `file:line` in that tree
(`git show v0.7.5:<path>` in a clone of mdkg-dev/mdkg), or the `--help` of
the 0.7.5 binary built from it.

Rules:

- Verify a claim against the source, never from memory. No page states a
  patch version as "latest": the registries are the source for that.
- A sentence with no evidence doesn't ship. Re-check this ledger against
  the released tree before publishing: line numbers move.
- `RELEASE_NOTES.md` is internal: the public repository has none at v0.7.5.
  Nothing on the site rests on it.

Where: `I` is `src/pages/index.astro`, `L` is `src/pages/llms.txt.ts`,
`F` is `src/pages/llms-full.txt.ts`, `S` is `src/data/site.mjs`.

## Section 1: hero

| Claim | Where | Evidence | Status |
|---|---|---|---|
| Shared memory and traffic control for coding agents | I:69; L:9; F:11 | README.md:3 | ok |
| mdkg keeps goals and decisions as Markdown in Git, and lets Claude Code, Codex, OpenCode and people see who is working on what, so two don't take the same work | I:9-10 (lead, meta description, structured data); L:11; F:13 | README.md:5-7 | ok, verbatim |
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
| A claim gets the same JSON answer, and the same refusal, whichever way it arrives | I:111 | docs/serve.md "Requests" ("returns the same envelope as the CLI and MCP"); the three runs (same `mdkg.claim.v1` envelope and `coord.lease_held`) | ok |
| CLI: `--json` gives the machine-readable envelope; example `mdkg claim src/parser.rs --json` | I:29-31 | README.md:85-87; the run | ok |
| MCP: the harness starts `mdkg mcp` over stdio and calls tools; `tools/call` `lease_claim` with `target` | I:34-36 | `mdkg mcp --help`; docs/connect.md:7-30; `tools/list` input schema; the run | ok |
| HTTP: `mdkg serve` answers API v1 (a draft) on a Unix socket, or on loopback with a token; the curl example | I:39-41 | `mdkg serve --help` ("The network API is still a draft", `--listen`); docs/serve.md "Requests" (`Mdkg-Actor`, `POST /v1/leases` is `claim`); the run | ok |
| Rust: the `mdkg-api` crate; Pre-1.0, no stable API yet; `cargo add mdkg-api` | I:44-46 | crates/mdkg-api/Cargo.toml:2-4 ("a minor version may break it"); docs/releasing.md:17 (library crates published to crates.io) | ok; `cargo add` works once 0.7.5 is on crates.io |

## Section 4: harnesses

| Claim | Where | Evidence | Status |
|---|---|---|---|
| Claude Code, Codex and OpenCode are equals | I:133; F:67 | README.md:91; docs/connect.md:3 | ok |
| Enable the files each harness reads: an AGENTS.md block, its MCP config and a mirror of the project's skills | I:134 | docs/connect.md:16-19 | ok |
| The three `mdkg install --enable agents-md,mcp:<harness>,skills:<dir>` lines | I:136-139; S:harnesses; F:69 | README.md:95-97; docs/connect.md:26 | ok |
| `mdkg mcp` serves the graph, leases and mail | F:71 | README.md:100 | ok |
| Core tools include show, search, next, lease_claim, lease_release, inbox and ack; `tools/list` names the full set | F:71 | README.md:100-102; docs/connect.md:44-52 | ok, labelled as examples |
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
| The quick start commands and their preconditions | F:46-59 | README.md:54-74 | ok, the two blocks character for character |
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

`/announcements/0-7-5/`. Indexable, not linked from navigation, not in the
sitemap. Evidence is CHANGELOG.md's "## 0.7.5" section at `e02915a4`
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
- 0.7.5 is released, before it is
- one harness featured over the others: Claude Code, Codex and OpenCode are three parallel rows

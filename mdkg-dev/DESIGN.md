# mdkg.dev design

## Direction

mdkg.dev is a home page, release announcements and a not-found page.
The home page says what mdkg is, shows it working, and sends the reader
to the docs. Everything a reader does next (install, the
quickstart, connecting an agent, security, release status, upgrading) is
on docs.mdkg.dev, and the old pages redirect there (`vercel.json`,
`astro.config.mjs`).

The page is five sections and a footer:

1. Hero: the H1, the lead, the install picker (every channel, one command
   shown at a time), one button (Run the quickstart), one text link (Read
   the docs), one line saying what the quickstart does, and the label "Pre-1.0 · macOS and Linux · MIT". Beside it,
   the hero artefact.
2. Decisions in Git, traffic in a local store: a two-row definition list.
3. One kernel, four interfaces: CLI, MCP, HTTP and Rust, one row and one
   example with a Copy button each. No interface is featured.
4. Claude Code, Codex and OpenCode as equals: three parallel rows, one
   command each. No harness is featured.
5. Limits: a quiet band with links to the docs.

`/404` is a short not-found page (not indexed) that points home and to
the docs.

## The hero artefact

The claim transcript: Ada claims `src/parser.rs`, Bob is refused and told
who holds it. It is real output copied character for character from
mdkg's `README.md`, never invented or shortened. The transcript
answers "why use this?" faster than any diagram, so the page has no
architecture diagram.

## Rules

- One H1 per page. It is at most 4rem on desktop and about 2.25rem on a 320 to
  390px phone. No viewport-unit heading sizes beyond that clamp.
- Prose with one artefact per section. No card grids, no eyebrow badges,
  no shadows.
- The 320px rule: no element makes the document wider than the
  viewport at 320px. Grid tracks are `minmax(0, 1fr)`, and grid and flex
  children get `min-width: 0`.
- Commands and transcripts wrap with a hanging indent (`white-space:
  pre-wrap; overflow-wrap: anywhere; padding-left: 2ch; text-indent:
  -2ch`). They never scroll sideways or clip.
- Every link opens in the same tab, docs and GitHub included. Every
  button and stand-alone link has a tap target at least 44px tall; a link
  inside a sentence keeps the line's height.
- The exact ocean gradient (`--ocean`) is decoration only (the terminal's
  dot). Where an accent carries text, a fill or a state it is one solid,
  AA-safe step of the same ramp: light `#1d4ed8 > #0369a1 > #0f766e`,
  dark `#60a5fa > #38bdf8 > #2dd4bf`. Links are the first step and the
  second on hover; the primary button is filled with the first step and
  the second on hover; the chosen install channel has a solid first-step
  border; on the always-dark terminal a Copy state is solid sky and a
  comment solid teal. A link's underline is solid, in the link's own
  colour.
- Every runnable block has a Copy button (`CommandLine`): install
  channels, interface examples, harness rows and the announcement's
  commands. Copy leaves out the `$ ` prompt; the MCP request shows none
  and copies as JSON. Recorded transcripts (`TerminalBlock`) have none.
- Headings balance their lines (`text-wrap: balance`); the H1 and H2 are
  set slightly tighter than body text.
- Public text never names other products of the author, and says
  "Pre-1.0" for the release status.

## Tokens

Shared with docs.mdkg.dev; `src/styles/global.css` holds them.

- System fonts only: `ui-sans-serif, system-ui, ...` and `ui-monospace,
  "SFMono-Regular", Menlo, ...`. No web fonts.
- Radius 8px. The wordmark is lowercase "mdkg", weight 800, in the text
  colour.
- Colours: `--bg`, `--surface`, `--surface-2`, `--border`, `--text`,
  `--text-2`, `--text-3`, `--accent`, `--accent-hover`, `--button-bg`,
  `--button-bg-hover`, `--on-button`, `--focus`, `--ocean` and the
  terminal set (with `--terminal-accent` and `--terminal-note`). Each has a light and a
  dark value, except the terminal, which is always dark.
- Theme: Auto. Dark values apply under `prefers-color-scheme: dark`;
  `color-scheme: light dark` and two `theme-color` metas follow it. There
  is no theme switch on this site (the docs keep Starlight's).

## Script

The page reads completely without JavaScript. Its one script is in
`CommandLine.astro`: it un-hides each Copy button, copies the exact
command (without the `$ ` prompt) with `navigator.clipboard.writeText`,
and shows "Copied" for about 2 seconds through an `aria-live="polite"`
region. No other script and no dependencies.

## Social card

`public/social-card.png` (1200x630) is the `og:image` and `twitter:image`
for mdkg.dev and docs.mdkg.dev. Its source is `social-card/card.html`: the
wordmark, the hero line and the refused claim from the transcript, on the
dark tokens, with the diagnostic code in solid sky and the holder in
solid teal. Run `node social-card/render.mjs` (local headless Chrome) to
render it again when the hero line, the transcript or the tokens change.

## Components

- `NavBar`: wordmark, then Quickstart, Docs, GitHub.
- `ButtonLink`: the one solid button.
- `InstallPicker`: the install channels as radio buttons, one command
  shown at a time; no script.
- `CommandLine`: one runnable block with a Copy button (`prompt={false}`
  for text that isn't a shell command).
- `TerminalBlock`: a titled transcript.
- `Footer`: "mdkg · MIT" and links to the docs, GitHub and the release
  notes, newest first (0.7.7, 0.7.6, 0.7.5).

## Accessibility

- Semantic landmarks and headings; one H1. A "Skip to content" link is
  the first tab stop.
- Visible focus rings on every link and button.
- Text contrast at least 4.5:1 in both themes; captions use `--text-3`.
- No meaning carried by colour alone.
- Forced-colors and reduced-motion rules stay in `global.css`.

## Claims

Every factual sentence on the page and in `llms.txt` and `llms-full.txt`
has a row in `CLAIMS.md` with its evidence in mdkg's public source. A sentence
without evidence doesn't ship.

## Announcements

Each release has an announcement at `/announcements/<version>/`
(`0-7-7`, `0-7-6`, `0-7-5`): indexable, linked from the footer ("0.7.7
release notes" and so on, newest first) and listed in the sitemap,
`llms.txt` and `llms-full.txt`. They share one layout: the version and
release date (the GitHub Release's UTC date, also `article:published_time`),
one H1, what to read before upgrading, what's new, the install commands
(the shell installer pinned to that tag) and the after-upgrade commands,
each with a Copy button. An older announcement links forward to the
next release in its date line, and a later one links back to the
previous one at its foot.

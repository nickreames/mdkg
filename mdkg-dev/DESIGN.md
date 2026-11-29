# mdkg.dev design

## Direction

mdkg.dev is one page. It says what mdkg is, shows it working, and sends
the reader to the docs. Everything a reader does next (install, the
quickstart, connecting an agent, security, release status, upgrading) is
on docs.mdkg.dev, and the old pages redirect there (`vercel.json`,
`astro.config.mjs`).

The page is four sections and a footer:

1. Hero: the H1, the lead, the Homebrew command, one button (Run the
   quickstart), one text link (Read the docs) and the label
   "Pre-1.0 · macOS and Linux · MIT". Beside it, the hero artefact.
2. Decisions in Git, traffic in a local store: a two-row definition list.
3. Claude Code, Codex and OpenCode as equals: three parallel rows, one
   command each. No harness is featured.
4. Limits: a quiet band with links to the docs.

## The hero artefact

The claim transcript: Ada claims `src/parser.rs`, Bob is refused and told
who holds it. It is real output copied character for character from
mdkg's `README.md`, never invented or shortened. The transcript
answers "why use this?" faster than any diagram, so the page has no
architecture diagram.

## Rules

- One H1. It is at most 4rem on desktop and about 2.25rem on a 320 to
  390px phone. No viewport-unit heading sizes beyond that clamp.
- Prose with one artefact per section. No card grids, no eyebrow badges,
  no shadows.
- The 320px rule: no element makes the document wider than the
  viewport at 320px. Grid tracks are `minmax(0, 1fr)`, and grid and flex
  children get `min-width: 0`.
- Commands and transcripts wrap with a hanging indent (`white-space:
  pre-wrap; overflow-wrap: anywhere; padding-left: 2ch; text-indent:
  -2ch`). They never scroll sideways or clip.
- Every link opens in the same tab, docs and GitHub included. Every link
  and button has a tap target at least 44px tall.
- No gradient on any surface that carries text. The primary button is
  solid `--button-bg` with white text.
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
  `--button-bg-hover`, `--accent-2` (teal, decorative only) and the
  terminal set. Each has a light and a dark value.
- Theme: Auto. Dark values apply under `prefers-color-scheme: dark`;
  `color-scheme: light dark` and two `theme-color` metas follow it. There
  is no theme switch on this site (the docs keep Starlight's).

## Script

The page reads completely without JavaScript. Its one script is in
`CommandLine.astro`: it un-hides each Copy button, copies the exact
command (without the `$ ` prompt) with `navigator.clipboard.writeText`,
and shows "Copied" for about 1.5 seconds through an `aria-live="polite"`
region. No other script and no dependencies.

## Social card

`public/social-card.png` (1200x630) is the `og:image` and `twitter:image`
for mdkg.dev and docs.mdkg.dev. Its source is `social-card/card.html`: the
wordmark, the hero line and the refused claim from the transcript, on the
dark tokens. Run `node social-card/render.mjs` (local headless Chrome) to
render it again when the hero line, the transcript or the tokens change.

## Components

- `NavBar`: wordmark, then Quickstart, Docs, GitHub.
- `ButtonLink`: the one solid button.
- `CommandLine`: one command with a Copy button.
- `TerminalBlock`: a titled transcript.
- `Footer`: "mdkg · MIT" and links to the docs and GitHub.

## Accessibility

- Semantic landmarks and headings; one H1.
- Visible focus rings on every link and button.
- Text contrast at least 4.5:1 in both themes; captions use `--text-3`.
- No meaning carried by colour alone.
- Forced-colors and reduced-motion rules stay in `global.css`.

## Claims

Every factual sentence on the page and in `llms.txt` and `llms-full.txt`
has a row in `CLAIMS.md` with its evidence in mdkg's public source. A sentence
without evidence doesn't ship.

## Announcements

`/announcements/0-7-5/` is the 0.7.5 announcement: indexable, but not
linked from navigation and not in the sitemap.

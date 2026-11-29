// Split a command or output line into the pieces a wrapped line may break
// between: at whitespace, and after commas when `commas` is set. Whitespace
// stays as text; each other piece renders as an unbreakable span (see the
// `.seg` rule in the components), so `mdkg-dev` or a timestamp never breaks
// at its hyphen unless the piece alone is wider than the line.
export function segments(text: string, commas = false): { text: string; seg: boolean }[] {
  return text
    .split(/(\s+)/)
    .filter((part) => part !== "")
    .flatMap((part) =>
      /^\s+$/.test(part)
        ? [{ text: part, seg: false }]
        : (commas ? part.split(/(?<=[,/])/) : [part]).map((piece) => ({ text: piece, seg: true }))
    );
}

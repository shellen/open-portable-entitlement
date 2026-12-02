// ABOUTME: Serves the OPE v0.1 specification markdown at /ope/spec/0.1.md.
// ABOUTME: Permanent Markdown URL for the superseded v0.1, with a note pointing to the current version.

export const data = {
  permalink: "/ope/spec/0.1.md",
  eleventyExcludeFromCollections: true,
};

// The archived text is left as published; the superseded note is added here,
// so Markdown readers see it as well as readers of the HTML page.
export function render(data) {
  const { current, adopted } = data.spec;
  const note =
    `> **Superseded.** OPE v0.1 was superseded by v${current} on ${adopted[current]}. ` +
    `The current version is at <https://feedspec.org/ope/spec/>; its Appendix C maps ` +
    `every v0.1 construct to its replacement.\n\n`;
  return note + data.spec.versions["0.1"].md;
}

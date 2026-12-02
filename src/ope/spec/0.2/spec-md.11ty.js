// ABOUTME: Serves the OPE v0.2 specification markdown at /ope/spec/0.2.md.
// ABOUTME: Permanent Markdown URL for v0.2, whichever version /ope/spec.md serves.

export const data = {
  permalink: "/ope/spec/0.2.md",
  eleventyExcludeFromCollections: true,
};

export function render(data) {
  return data.spec.versions["0.2"].md;
}

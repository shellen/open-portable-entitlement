# Open Portable Entitlement (OPE)

**A portable entitlement layer for the open web.**

OPE lets a person prove they hold access to something (an article, a podcast episode, a course, a pro feature, an API) and carry that proof across the apps they choose. It is built from OAuth 2.0 and its published RFCs, and adds only the claims that say what a person holds.

## Why OPE?

The web's subscription ecosystem is fragmented. Every publisher builds their own paywall, every podcast platform locks premium episodes to its app, every reader negotiates its own deals, and subscribers are locked into platform-specific access. OPE proposes a standard entitlement layer that sits between distribution (RSS, Atom, JSON Feed, the web, and apps) and payment processing (Stripe, x402, Lightning). Publishers keep control. Users gain portability. The open web gets a missing piece.

OPE doesn't handle payments — it proves you're allowed in. How you earned access (subscription, gift, institutional, patronage, trial, ad-free tier) is up to the publisher. OPE standardizes how that access is verified, for articles, podcast episodes, video, courses, software features, and any other gated Asset.

## Read the Spec

The current version is **v0.2**, adopted on December 2, 2026 after a public comment period. It rebuilds OPE on standard OAuth 2.0 and supersedes v0.1.

- **[v0.2 specification](https://feedspec.org/ope/spec/)**: navigable docs with sidebar and section anchors, also at [/ope/spec/0.2/](https://feedspec.org/ope/spec/0.2/); source in [`OPE-Specification.md`](./OPE-Specification.md)
- **[v0.1 (superseded)](https://feedspec.org/ope/spec/0.1/)**: kept at its permanent URL; source in [`archive/`](./archive/OPE-Specification-0.1.md)
- **[Changelog](./CHANGELOG.md)**: what changed in each revision; Appendix C of the spec has the full record
- **[Feed namespace for v0.2](https://feedspec.org/ope/ns/0.2/)**: the `ope:` elements for RSS and Atom

Implementers of v0.1 should start with Appendix C of v0.2, which maps every v0.1 construct to its replacement. Appendix D lists the questions still open. Which version `/ope/spec/` serves is set in `src/_data/spec.js`.

## Try the Demo

The **[OPE Eleventy Demo](https://github.com/shellen/ope-eleventy-demo)** is a working reference implementation you can run locally in one command. It implements **v0.2**, and runs live with a walkthrough at [feedspec.org/ope/demo/](https://feedspec.org/ope/demo/). It includes:

- **Publisher**: an Eleventy blog with the Feeds and Web profiles
- **License Server**: records subscriptions and issues License Tokens
- **Reader app**: a separate app that unlocks the same posts with no second subscription

```bash
git clone https://github.com/shellen/ope-eleventy-demo.git
cd ope-eleventy-demo
./run-demo.sh
```

## Repository layout

```
OPE-Specification.md   The v0.2 specification (the source of /ope/spec/, /ope/spec/0.2/, and their .md versions)
CHANGELOG.md           What changed in each revision
archive/               The superseded v0.1 text
profiles/              Supporting profile material: the v0.1 atproto draft and feed batch retrieval (both informative)
src/                   The feedspec.org site: the OPE landing page, the spec pages, the feed
                       namespace pages, the demo walkthrough (/ope/demo/), and an entitlement builder
src/_data/spec.js      Renders each spec version, and sets which one /ope/spec/ serves
tests/                 Playwright site and accessibility tests
docs/                  Design notes for the site
```

## Local Development

You need Node.js 20 or later.

```bash
npm install
npm run dev
```

Opens a local server at `http://localhost:8080` with live reload.

## Build

```bash
npm run build
```

Outputs to `_site/`.

## Test

```bash
npm test
```

Runs the Playwright site and accessibility tests against a local server. On every push to `main`, GitHub Actions builds the site, runs the tests, and deploys it to GitHub Pages at feedspec.org.

## Contributing

Feedback, questions, and contributions are welcome:

1. **Open an issue** to discuss ideas or report problems. For a substantive change to the spec, include a scenario, the text being changed, and replacement text.
2. **Submit a pull request** for spec changes or site improvements.

The specification source is `OPE-Specification.md` (v0.2); the v0.1 text is in `archive/`, and supporting profile material is in `profiles/`. The site is built with [Eleventy](https://www.11ty.dev/) and [Tailwind CSS](https://tailwindcss.com/).

## Author

[Jason Shellen](https://shellen.com) — [@shellen.com](https://bsky.app/profile/shellen.com) on Bluesky

## License

This specification and site are licensed under the [Apache License 2.0](./LICENSE).

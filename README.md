# versomd.com

The landing page of [Verso](https://versomd.com): Markdown notes in
Obsidian-compatible folders, local-first, with a self-hosted server named
UniVerso. Static [Astro](https://astro.build) site in pt-BR (at `/`) and
English (at `/en/`), served by Cloudflare Pages, with a waitlist kept in
Cloudflare KV by a Pages Function. No analytics, no cookies, no third party.

## Where the downloads are

Verso's repository is public (MPL-2.0) and its builds are on its GitHub
releases page. The site's own download page, `/baixar/` (`/en/download/` in
English), lists every file of the newest production release and of the
newest test release, each with its name, version, size and one line on
installing it, and puts the one for the visitor's system at the top; the
header's "Baixar"/"Download" button, the hero's and the call at the end of
a page lead there. The waitlist is "an e-mail when a new version comes out".

How the page gets a new version: **it is read at build time**. `npm run
build` asks the GitHub API (`api.github.com/repos/SergioSJS/verso/releases`,
public, no token) for the releases (`src/lib/releases.ts`). If that fails —
offline, the anonymous limit of 60 requests an hour per address, GitHub down
— the build says so in its log and uses the committed copy
`src/data/releases.json`; the page then says the list is the saved one, with
its date. The build never fails because of GitHub. So after a release:

- redeploy (Cloudflare Pages rebuilds on every push to `main`, or *Retry
  deployment* in its dashboard), and
- refresh the copy, review the diff and commit it: `npm run releases:refresh`.

Optional build variables: `GITHUB_TOKEN` (sent with the request, for a
build machine whose address is over the limit), `VERSO_RELEASES_OFFLINE=1`
(skip the fetch) and `VERSO_RELEASES_URL` (fetch another address, e.g. to
prove the fallback with an address that does not answer).

The page does not ask GitHub again from the visitor's browser: the
Content-Security-Policy's `connect-src 'self'` (`public/_headers`) forbids it,
and widening it is a decision for the maintainer.

## Run it

```sh
npm install
npm run dev            # http://localhost:4321
npm run build          # static site in dist/
npm run check          # astro check + the Function's types
npm run check:tokens   # design tokens against the Verso window (below)
```

Node 22 or newer.

To try the waitlist locally, with a throwaway KV namespace:

```sh
npm run build
npx wrangler pages dev dist --kv WAITLIST
```

## What is where

| Path | What it is |
|---|---|
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | Every word of the site. pt-BR is written first; en mirrors it field for field (`src/i18n/types.ts`). |
| `src/layouts/Base.astro` | Every page's frame: the header with the pages (the current one marked with `aria-current`), the language switch, the footer, and the "back to top" link of a long page with its small script. |
| `src/components/Landing.astro`, `src/styles/home.css` | The home page: hero, "in short" strip, what is already inside (pictures as tabs, then the rest in a line each), the RPG table, what it means to someone who uses Obsidian, three ways to use it, what it does not do yet, questions, waitlist. Each section ends in a link to the page that goes further. A script sends an old link to a section that moved (`#como-funciona`, `#motion`, `#comparativo?f=…`) to its page. |
| `src/components/Tabs.astro` | Pictures or recordings one at a time under a row of tabs: what is inside (home page) and the recordings (UniVerso's page). |
| `src/components/Scenarios.astro`, `ScenarioMap.astro`, `src/lib/scenarios.ts`, `src/styles/scenarios.css` | UniVerso's page, "Com ou sem servidor" / "With or without a server": a column per way of setting Verso up (the words in the locale files, `scenarios`), each with a small inline SVG of where the files live (ink hairlines, a seal dot where a whole copy lives, brass dashes for sync; a `<title>` and `<desc>` name it), the install order and a link to its section of the wiki lesson *Como Você Vai Usar o Verso*. The lesson and each section must exist in the imported wiki, or the build fails. The home page shows three of them, in a line each (`ways` in the locale files). |
| `src/components/FeaturesPage.astro` | Recursos / Features: the files are the truth, what Verso does today (in a reader's words), then the roadmap to V1 as a rail: the stretches (ready in the test version, up to V1, after V1) with their counts, "you are here" and the V1 flag on the line, each item one line that opens to its text (`<details>`), no dates. |
| `src/components/ServerPage.astro` | UniVerso: the server in three steps with their pictures, what it does, and the numbers measured on a 1-core, 1 GB machine. |
| `src/components/ComparePage.astro` | Comparativo / How it compares: one table, Verso first, then thirteen note, worldbuilding and solo-play tools (checked against each product's official pages, no prices); the capability and Verso columns stay put while the others scroll sideways. |
| `src/components/DownloadPage.astro`, `src/styles/download.css` | Baixar / Download: the box for the visitor's system (filled by the page's script from User-Agent Client Hints or the User-Agent: macOS → the Apple-chip zip or the Intel one, Windows → the installer, Linux → the x64 or the ARM64 AppImage with the .deb and .rpm after it (the processor comes from the Client Hints' `architecture`; Safari and Firefox do not send it, and then both files are offered with a line on how to tell, never a guess), Android → the APK, iPad/iPhone → the .ipa through AltStore Classic; nothing is stored or sent; without JavaScript the box stays hidden), then each channel's files — the app, the command line, UniVerso with its installer and the wiki's install lessons, and, folded, the checksums list, its signature and the minisign key. A wiki link it names that does not exist fails the build. |
| `src/lib/releases.ts`, `src/lib/releases-data.mjs`, `src/lib/releases-kinds.mjs`, `src/data/releases.json`, `scripts/releases.test.mjs` | The releases at build time: the fetch, the fallback copy, and what each file is for (`releases-kinds.mjs`: the name patterns, as the product's release workflow writes them, `scripts/release-page.mjs` there; both processors of a Mac and of Linux). `npm test` (also part of `npm run check`) checks the patterns against the beta.4 asset list and the committed copy. |
| `src/lib/altstore-data.mjs`, `src/pages/altstore/source.json.ts`, `public/altstore/icon.png`, `scripts/check-altstore.mjs` | `/altstore/source.json`, the AltStore Classic source for the iPad and iPhone app (ADR 0119), made at build time from the same releases as the download page: the newest release with an `-ios.ipa` (its address, size, date; version and build number by the iOS rule of Verso's `scripts/release.mjs`). It moves with the releases: refresh the copy and redeploy as above. `npm run check` (`check:altstore`) validates it against the fields AltStore requires. |
| `scripts/releases-refresh.mjs` | `npm run releases:refresh`: rewrites `src/data/releases.json` from the GitHub API. |
| `src/components/PageHead.astro`, `CtaStrip.astro` | The head of a page other than the home page; the call at the end of one (the waitlist, and the download page). |
| `src/pages/` | `/` and `/en/`; `/recursos/` and `/en/features/`; `/universo/` and `/en/universo/`; `/comparativo/` and `/en/compare/`; `/baixar/` and `/en/download/`; `/obrigado/` and `/en/thanks/`; `/lista/nao-deu/` and `/en/waitlist/failed/`; `404`; `sitemap.xml`. |
| `src/styles/tokens.css` | Colours, fonts and measure copied from the Verso window. |
| `src/styles/site.css` | The page's layout. |
| `public/media/` | Screenshots and the four recordings (GIF; a PNG poster of each for reduced motion; an animated WebP where it is smaller). |
| `public/fonts/` | Fraunces, Literata, Instrument Sans (SIL OFL 1.1, licences beside them). |
| `public/waitlist.js` | Sends the form with `fetch` and answers in place. |
| `<script>` in `Tabs.astro` | The pictures and the recordings as tabs (one at a time, arrow keys; "play" under reduced motion). Bundled into `/_astro/` as a file, never inlined, for the Content-Security-Policy. Without JavaScript they stand stacked. |
| `<script>` in `ComparePage.astro` | The comparison's controls: shortcuts, a chip per tool, a chip per capability group, "only what differs", a polite count and "show everything"; the view in the address (`/comparativo/#comparativo?f=…&g=…&diff=1`, `/en/compare/#compare?…` in English) and, as a convenience, in `localStorage`; and a copy of the tools' row that stays at the top of the screen while the table's own header is above it, kept to its column widths and sideways scroll; and it measures the capability column, whose width is Verso's offset when it stays put. Bundled into `/_astro/` like the first. Without JavaScript the whole table stands and the controls stay hidden. |
| `public/_headers` | Content-Security-Policy and caching on Cloudflare Pages. |
| `functions/api/waitlist.ts` | The waitlist's endpoint (Cloudflare Pages Function). |
| `src/content/wiki/{pt,en}/`, `public/wiki-assets/` | The wiki: a committed snapshot of the product's tutorial vaults (`demo-vault/`, `demo-vault-en/`), one page per numbered lesson, with `_meta.json` (the product version and commit it was taken at). Never edit by hand. |
| `src/lib/rehype-mermaid.mjs` | The wiki's ```` ```mermaid ```` blocks drawn into inline SVG at build time by [beautiful-mermaid](https://github.com/lukilabs/beautiful-mermaid) (MIT; pure JavaScript, its layout from elkjs, EPL-2.0, at build time only): no script reaches the visitor and the Content-Security-Policy stays as it is. The library's `<style>` and `style` attribute are dropped; its custom properties come from `wiki.css`, from the tokens, so a diagram follows light and dark. Mermaid's `accTitle`/`accDescr` name the SVG; the source stays in a closed "Código do diagrama" under it. A type the library does not draw (gitGraph, pie…) stays as code with a line saying so; a block it fails on stays as code and the build says which. |
| `scripts/wiki-import.mjs` | Refreshes that snapshot from `../verso` (read only): `node scripts/wiki-import.mjs [--verso <path>]`, then review the diff and commit. The build reads only the snapshot, never the product repository. |
| `src/pages/wiki/`, `src/pages/en/wiki/` | `/wiki/` and `/en/wiki/`: the index, `<slug>/` pages for people and `<slug>.md` for AI assistants. `/llms.txt`, `/llms-full.txt` (pt-BR), `/en/llms-full.txt` (English). |
| `src/components/WikiIndex.astro`, `WikiPage.astro`, `WikiNav.astro`, `WikiToc.astro`, `src/styles/wiki.css` | The wiki for people. The index: a field that filters the topics as you type (shown only with JavaScript; without it the whole list stands), the common questions, every topic grouped with its one-line description. A page: the topics on the left and "On this page" (its h2/h3) on the right from 70rem, both sticky; under that width a bar under the header with the two as disclosures. Heading emoji from the vault are dropped by the import script. |
| `src/components/AskAi.astro` | "Ask an AI": a question field and links that open an assistant with a prompt that points at the wiki's Markdown; a quiet section at the end of the index, a closed disclosure after a page. Works without JavaScript (the prompt in a `<details>`). |
| `scripts/check-tokens.mjs` | The tokens' drift check. |
| `scripts/compare/` | The comparison's one source for both languages (`compare_data.py`) and the emitter that writes it into the two locale files (`emit.py`). |
| `CLAUDE.md` | How an AI session works on this site: where the product's facts come from, the comparison's rules, checks, commits. |

## Design tokens

`src/styles/tokens.css` holds, between its `BEGIN copied` and `END copied`
lines, the custom properties of the Verso window's first `:root` block
(`app/ui/css/base.css` in the product repository), character for character,
and names the product commit they were copied at. The window's layout widths
(`--side-w`, `--ribbon-w`, `--rail-w`) are left out; the radii are the site's
own, since the window has no radius variables.

`npm run check:tokens` compares them with the product checked out beside this
repository (`../verso`, or `--product <path>`, or `VERSO_REPO`): every copied
token must exist in the product with the same value, every product token but
the three above must be copied, and every font file in `public/fonts` must be
byte-equal to the window's. It exits 1 on drift, 2 when the product cannot be
found. To update: copy the values again and change the commit in the
`BEGIN` line.

In CI the product is private: with a repository secret `VERSO_READ_TOKEN` (a
fine-grained token with read-only *Contents* on `SergioSJS/verso`) the workflow
checks the product out and compares for real; without it the step warns and
passes.

## The waitlist

`POST /api/waitlist` takes `email`, `lang` (`pt-BR` or `en`) and `website`
(a hidden trap; people leave it empty), as a form or as JSON.

- The e-mail must look like one (at most 254 characters, one `@`, a domain
  with a dot); otherwise `400 invalid_email`.
- Each network address gets 5 attempts an hour, counted under
  `rate:<sha256 of the address and the hour>` with a one-hour TTL; past that,
  `429 rate_limited`. The address itself is never stored. KV is eventually
  consistent, so the limit is approximate, which is enough here.
- A valid address is stored as `{ "email", "lang", "at" }` under
  `email:<sha256 of the lowercased e-mail>`. The same address again changes
  nothing and gets the same answer, so the answer does not reveal who is on
  the list. A filled trap gets the same answer and stores nothing.
- A POST from another site's page (a foreign `Origin`) gets `403`; a body over
  4 KB gets `413`; a missing binding or a KV failure gets `503 unavailable`.
- With `Accept: application/json` (the page's script) the answer is
  `{ "ok": true }` or `{ "ok": false, "error": "…" }`. Without it (no
  JavaScript) the answer is a `303` to the thank-you page or to the "could not
  save" page, in the form's language.

Reading the list:

```sh
npx wrangler kv key list --namespace-id <id> --prefix email: --remote
npx wrangler kv key get --namespace-id <id> "email:<hash>" --remote
```

## Deploy on Cloudflare Pages

1. **Workers & Pages → Create → Pages → Connect to Git**, pick this
   repository. Production branch `main`. Framework preset *Astro*, or by hand:
   build command `npm run build`, output directory `dist`. Under
   *Environment variables* set `NODE_VERSION` to `22`.
2. **The KV namespace**: *Storage & Databases → KV → Create* (for instance
   `versomd-waitlist`), or `npx wrangler kv namespace create versomd-waitlist`.
3. **The binding**: in the Pages project, *Settings → Bindings → Add → KV
   namespace*, variable name **`WAITLIST`**, the namespace above, for
   *Production* (and *Preview* if previews should accept sign-ups — a
   separate namespace keeps test addresses out of the real list). Redeploy
   once after adding it. Without the binding the form answers "could not
   save" and the Function logs why.
4. **Custom domains**: *Custom domains → Set up a domain*, add `versomd.com`
   and `www.versomd.com`.
   - With the domain's DNS on Cloudflare (the zone added to the account),
     Pages creates both records itself.
   - With DNS at the registrar: `www` is a `CNAME` to the project's
     `<project>.pages.dev` host. The apex cannot be a CNAME at most
     registrars: either move the domain's nameservers to Cloudflare (then
     Pages handles the apex), or point the apex at `www` with the
     registrar's redirect.
   - Optionally a *Redirect Rule* (or *Bulk Redirects*) sends `www` to the
     apex, so there is one address.

There is no `wrangler.toml` on purpose: once a Pages project has one, that
file becomes the source of truth for its settings and bindings and the
dashboard can no longer change them. If you prefer configuration as code,
add one with `pages_build_output_dir = "dist"` and a `[[kv_namespaces]]`
entry (`binding = "WAITLIST"`, `id = "<the namespace id>"` — an identifier,
not a secret), and stop setting the binding in the dashboard.

Nothing here is a secret. The only one the project uses is the optional
`VERSO_READ_TOKEN` in GitHub Actions, kept as a repository secret.

## CI

`.github/workflows/check.yml` runs on pull requests only: `npm ci`, build,
`astro check` and the Function's types, then the tokens check. One Linux job;
Cloudflare Pages builds `main` by itself.

## Licence and authenticity

- **The site's code** (everything under `src/`, `functions/`, `scripts/`,
  `public/*.js`, the configuration) is under the Mozilla Public License 2.0,
  the same licence as Verso: see `LICENSE`.
- **The text, the screenshots and recordings, the icon and the names
  Verso and UniVerso** are © 2026 Sérgio J. Sousa, all rights reserved. They
  are not covered by the MPL: a copy of this site under another address may
  not reuse them.
- **The fonts** are under the SIL Open Font License 1.1, with their licences
  beside them in `public/fonts/`.

The official site is **https://versomd.com**; its source is this repository.
Verso's builds and UniVerso's packages come only from the releases of
**github.com/SergioSJS/verso**, signed with minisign:

```
RWS1zv2nvs/ng1hA0YspwOg7wGda98zkXjVfx8m9CtT5obRW5zabNHaT
```

The app checks that signature before it updates itself; `universo.sh`
checks it before it installs. `https://versomd.com/universo.sh` redirects
(`public/_redirects`) to `packaging/server/universo.sh` on the product
repository's `main`, the only copy; it answers once that repository is
public.

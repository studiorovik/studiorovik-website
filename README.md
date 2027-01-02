# STUDIO ROVIK website

Single-page website for STUDIO ROVIK. Plain HTML and CSS, no framework, no build step.
Two small scripts, both self-hosted: the London clock in the header and the opening animation.
The site still works fully with JavaScript switched off.

## Files
- `index.html`: the site (Projects, Research, About, Contact)
- `privacy.html`, `404.html`
- `assets/site.css`: all styles and design tokens
- `assets/clock.js`: London clock in the header
- `assets/intro.js`: opening animation (plays once per visit; set `ONCE_PER_SESSION` to `false` to see it on every load)
- `assets/fonts`: Inter and Roboto Mono, self-hosted (SIL Open Font Licence)
- `assets/img`: photos, 800/1400/2200 px WebP, location data removed
- `assets/logo`: favicon files
- `_headers`: security headers for Cloudflare (only the site's own files may load; no third parties)
- `robots.txt`, `sitemap.xml`

## Before go-live (founder)
- [ ] Confirm the Instagram (instagram.com/studiorovik) and LinkedIn (linkedin.com/company/studiorovik) addresses. They are placeholders until confirmed.
- [ ] Confirm CRU Homes is happy with Northwood being shown (text and photos; one photo shows site workers' faces).
- [ ] Privacy page date is set to "December 2026"; change it if the site goes live later.
- [ ] Domain: the page metadata assumes `studiorovik.com`. Change it if the domain is different.

## How the pieces connect
- **GitHub** stores the website files, with a full history of every change.
- **GitHub Actions** (`.github/workflows/deploy.yml`) publishes the site to **Cloudflare Pages** whenever a change is merged into `main`, and gives every pull request its own private preview link.
- **Cloudflare Pages** serves the site at `studiorovik-website.pages.dev` (and the custom domain once added).
- Publishing needs one secret in GitHub: `CLOUDFLARE_API_TOKEN` (Repository → Settings → Secrets and variables → Actions). It is a Cloudflare token limited to "Cloudflare Pages: Edit". Never put it in a file.

## Changing the site
Claude (or anyone) opens a pull request → a preview link appears in the Actions run → you check it → you merge → live within about a minute.

## Releasing changes to styles or scripts
Files in `assets/` are cached by browsers for 30 days. Every page links them with a version tag,
for example `assets/site.css?v=20261214`. When `site.css` or any script changes, change that number
in every `.html` file (use the release date), so returning visitors fetch the new files.

## Languages (EN / IT / FR)
English pages are the source. Italian and French pages in `it/` and `fr/` are generated, never edited by hand.
After changing any English page (or rebuilding the research articles with build.py), run:

    python3 tools/i18n/build_i18n.py

It adds the EN / IT / FR switch and hreflang links to every page, writes `it/` and `fr/`, and rebuilds `sitemap.xml`.
Translations are in `tools/i18n/tr_*.py`, keyed by the exact English text. If any English text has no
translation the script stops and lists it, so add the Italian and French there and run it again.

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
- **GitHub** stores the website files (the repository). Every change is saved there with a history, so nothing is ever lost.
- **Cloudflare Pages** watches the repository. When the `main` branch changes, it publishes the new site within about a minute. Free.
- **Your domain** points at Cloudflare. Visitors type studiorovik.com and Cloudflare serves the files.
- Changes: Claude prepares them on a separate branch, Cloudflare gives that branch a private preview link, you check it, you approve (merge) on GitHub, and it goes live.

## Going live (first time, about 30 minutes, free)
1. github.com: sign in, New repository, name `studiorovik-website`, **Public**, tick "Add a README", Create.
2. claude.ai: Settings → Connectors → connect GitHub, and allow access to `studiorovik-website`. Claude can then put the files in the repo for you as a pull request.
3. Repository → Settings → Rules → Rulesets → New branch ruleset: target `main`, tick "Require a pull request before merging" and "Block force pushes". Bypass list: only you.
4. dash.cloudflare.com: sign up free → Workers & Pages → Create → Pages → Connect to Git → choose `studiorovik-website`. Framework preset: None. Build command: leave empty. Build output directory: `/`. Save and Deploy.
5. Check the `studiorovik-website.pages.dev` address on your phone and computer.
6. Only then: Pages project → Custom domains → add your domain. You make this change yourself.

"""Builds the Italian (/it/) and French (/fr/) versions of every page from the English pages,
and adds the EN / IT / FR switch, hreflang links and locale tags to all three.

Run from the repo root, after any English page changes (and after research articles are rebuilt):
    python3 tools/i18n/build_i18n.py
Translations live in the tr_*.py files next to this script, keyed by the exact English text.
The script stops and lists any English text that has no translation, so nothing ships half-translated.
"""
import glob, html, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from load import load
from seg import TOKEN, translate

SITE = "https://studiorovik.com"
LANGS = {"en": ("en-GB", "en_GB", "EN", "English"), "it": ("it", "it_IT", "IT", "Italiano"), "fr": ("fr", "fr_FR", "FR", "Français")}
PAGES = ["index.html", "about.html", "contact.html", "gallery.html", "privacy.html", "404.html"] + sorted(glob.glob("research/*.html"))

def clean_path(page):  # English URL path for a page file
    if page == "index.html": return "/"
    return "/" + page[:-5]
def lang_path(lang, page):
    p = clean_path(page)
    return p if lang == "en" else "/" + lang + p

def french_typography(s):
    s = re.sub(r" ([:;?!»])", "\u00a0\\1", s)
    s = s.replace("« ", "«\u00a0")
    s = re.sub(r"(\d) (h|%|m²)(?![a-zà-ÿ])", "\\1\u00a0\\2", s)
    s = re.sub(r"(\d) (\d{3})\b", "\\1\u00a0\\2", s)
    return s

def switch_html(lang, page):
    links = []
    for l, (_, _, short, name) in LANGS.items():
        cur = ' aria-current="true"' if l == lang else ""
        links.append(f'<a href="{lang_path(l, page)}" hreflang="{LANGS[l][0]}" lang="{LANGS[l][0]}" aria-label="{name}"{cur}>{short}</a>')
    others = "".join(a for a in links if 'aria-current' not in a)
    current = LANGS[lang][2]
    return ('<span class="lang" role="group" aria-label="Language">' + "".join(links) + "</span>"
            + f'<details class="lang-m"><summary aria-label="Language">{current}</summary><span class="lang-pop">{others}</span></details>')

def head_block(lang, page):
    out = ["<!--i18n-->"]
    if page != "404.html":
        for l in LANGS:
            out.append(f'<link rel="alternate" hreflang="{LANGS[l][0]}" href="{SITE}{lang_path(l, page)}">')
        out.append(f'<link rel="alternate" hreflang="x-default" href="{SITE}{lang_path("en", page)}">')
    out.append(f'<meta property="og:locale" content="{LANGS[lang][1]}">')
    for l in LANGS:
        if l != lang: out.append(f'<meta property="og:locale:alternate" content="{LANGS[l][1]}">')
    out.append("<!--/i18n-->")
    return "\n".join(out)

def add_shared(s, lang, page):
    """Switch, hreflang block, current-page marker. Idempotent."""
    s = re.sub(r"\n?<!--i18n-->.*?<!--/i18n-->", "", s, flags=re.S)
    s = s.replace("</head>", head_block(lang, page) + "\n</head>", 1)
    s = re.sub(r'<span class="lang" role="group"[^>]*>.*?</span>', "", s, flags=re.S)
    s = re.sub(r'<details class="lang-m">.*?</details>', "", s, flags=re.S)
    s = re.sub(r'(<nav aria-label="[^"]*">.*?)(</nav>)', lambda m: m.group(1) + switch_html(lang, page) + m.group(2), s, count=1, flags=re.S)
    s = s.replace(' aria-current="page"', "")
    target = {"about.html": "about", "contact.html": "contact"}.get(page)
    if target:
        s = re.sub(r'(<nav aria-label="[^"]*">.*?<a href="%s")' % target, r'\1 aria-current="page"', s, count=1, flags=re.S)
    return s

ASSET = re.compile(r'^(?:\.\./)*(assets/|favicon\.ico)')
def deepen(url):
    """One folder deeper: prefix ../ to asset paths only; page links stay inside the language folder."""
    if ASSET.match(url): return "../" + url
    return url
def fix_paths(s):
    def attr(m):
        name, val = m.group(1), m.group(2)
        if name == "srcset":
            val = ", ".join(" ".join([deepen(p.split()[0])] + p.split()[1:]) for p in val.split(","))
        else:
            val = deepen(val)
        return f'{name}="{val}"'
    out = []
    for part in TOKEN.split(s):
        if part and part.startswith("<") and not part.lower().startswith(("<script", "<style", "<!--")):
            part = re.sub(r'\b(href|src|srcset)="([^"]*)"', attr, part)
        elif part and part.lower().startswith("<script") and " src=" in part[:200]:
            part = re.sub(r'\bsrc="([^"]*)"', lambda m: f'src="{deepen(m.group(1))}"', part, count=1)
        out.append(part)
    return "".join(out)

def tr_json(obj, D):
    skip = {"@type", "@id", "url", "item", "email", "telephone", "logo", "image", "mainEntityOfPage", "sameAs", "@context", "propertyID", "value", "postalCode", "addressCountry", "streetAddress", "addressLocality", "inLanguage", "datePublished", "dateModified", "legalName", "alternateName"}
    if isinstance(obj, dict):
        return {k: (v if k in skip else tr_json(v, D)) for k, v in obj.items()}
    if isinstance(obj, list):
        return [tr_json(v, D) for v in obj]
    if isinstance(obj, str):
        return D.get(obj, obj)
    return obj

def localise(s, lang, page, D, missing):
    s = translate(s, D, missing)
    s = s.replace('<html lang="en-GB">', f'<html lang="{LANGS[lang][0]}">', 1)
    for tag in ("canonical",):
        s = re.sub(r'(<link rel="canonical" href=")%s([^"]*)"' % re.escape(SITE), lambda m: m.group(1) + SITE + "/" + lang + m.group(2) + '"', s)
    s = re.sub(r'(<meta property="og:url" content=")%s([^"]*)"' % re.escape(SITE), lambda m: m.group(1) + SITE + "/" + lang + m.group(2) + '"', s)
    def ld(m):
        data = tr_json(json.loads(m.group(1)), D)
        txt = json.dumps(data, ensure_ascii=False)
        txt = txt.replace('"inLanguage": "en-GB"', f'"inLanguage": "{LANGS[lang][0]}"').replace('"inLanguage":"en-GB"', f'"inLanguage":"{LANGS[lang][0]}"')
        txt = re.sub(r'"(item|mainEntityOfPage|url)": "%s/(?!assets)([^"]*)"' % re.escape(SITE), lambda mm: f'"{mm.group(1)}": "{SITE}/{lang}/{mm.group(2)}"', txt)
        return '<script type="application/ld+json">' + txt + "</script>"
    s = re.sub(r'<script type="application/ld\+json">(.*?)</script>', ld, s, flags=re.S)
    s = fix_paths(s)
    return s

def main():
    D = load()
    D["fr"] = {k: french_typography(v) for k, v in D["fr"].items()}
    missing = set()
    for page in PAGES:
        en = open(page, encoding="utf-8").read()
        en = add_shared(en, "en", page)
        open(page, "w", encoding="utf-8").write(en)
        for lang in ("it", "fr"):
            out = localise(add_shared(en, lang, page), lang, page, D[lang], missing)
            path = os.path.join(lang, page)
            os.makedirs(os.path.dirname(path), exist_ok=True)
            open(path, "w", encoding="utf-8").write(out)
    if missing:
        print("UNTRANSLATED TEXT (add to tools/i18n/tr_*.py):")
        for m in sorted(missing): print("  ", repr(m))
        sys.exit(1)
    # sitemap with language alternates
    urls = [p for p in PAGES if p != "404.html"]
    rows = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for p in urls:
        for lang in LANGS:
            rows.append("<url><loc>%s%s</loc><lastmod>2026-12-30</lastmod>" % (SITE, lang_path(lang, p)))
            for l in LANGS:
                rows.append('  <xhtml:link rel="alternate" hreflang="%s" href="%s%s"/>' % (LANGS[l][0], SITE, lang_path(l, p)))
            rows.append('  <xhtml:link rel="alternate" hreflang="x-default" href="%s%s"/>' % (SITE, lang_path("en", p)))
            rows.append("</url>")
    rows.append("</urlset>")
    open("sitemap.xml", "w").write("\n".join(rows) + "\n")
    print("built", len(PAGES), "pages x 2 languages; sitemap", len(urls) * 3, "URLs")

if __name__ == "__main__":
    main()

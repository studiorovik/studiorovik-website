import re, html
# Segments: text nodes outside script/style/svg, plus translatable attributes.
ATTRS = ('alt','aria-label','placeholder','title','value')
META_NAMES = ('description','og:title','og:description','twitter:title','twitter:description','og:image:alt')
TOKEN = re.compile(r'(<script\b.*?</script>|<style\b.*?</style>|<svg\b.*?</svg>|<!--.*?-->|<[^>]+>)', re.S|re.I)
def tag_attr_segments(tag):
    out=[]
    for m in re.finditer(r'\s(%s)="([^"]*)"' % '|'.join(ATTRS), tag):
        out.append((m.group(1), m.group(2), m.span(2)))
    if tag.lower().startswith('<meta'):
        nm = re.search(r'(?:name|property)="([^"]+)"', tag)
        if nm and nm.group(1) in META_NAMES:
            m = re.search(r'\scontent="([^"]*)"', tag)
            if m: out.append(('content', m.group(1), m.span(1)))
    return out
def segments(s):
    segs=[]
    for part in TOKEN.split(s):
        if not part: continue
        if TOKEN.fullmatch(part):
            if part.lower().startswith(('<script','<style','<svg','<!--')):
                if part.lower().startswith('<svg'):
                    for m in re.finditer(r'aria-label="([^"]*)"', part): segs.append(m.group(1))
                continue
            for a,v,_ in tag_attr_segments(part): segs.append(v)
        else:
            t=part.strip()
            if t: segs.append(t)
    return segs
def translate(s, D, missing):
    out=[]
    for part in TOKEN.split(s):
        if not part: continue
        if TOKEN.fullmatch(part):
            low=part.lower()
            if low.startswith(('<script','<style','<!--')): out.append(part); continue
            if low.startswith('<svg'):
                part=re.sub(r'aria-label="([^"]*)"', lambda m: 'aria-label="%s"'%look(m.group(1),D,missing), part)
                out.append(part); continue
            segs=tag_attr_segments(part)
            for a,v,(i,j) in sorted(segs, key=lambda x:-x[2][0]):
                part=part[:i]+look(v,D,missing)+part[j:]
            out.append(part)
        else:
            t=part.strip()
            if not t: out.append(part); continue
            i=part.index(t); out.append(part[:i]+look(t,D,missing)+part[i+len(t):])
    return ''.join(out)
def look(v,D,missing):
    u=html.unescape(v)
    if u in D: return html.escape(D[u], quote=True).replace('&#x27;', "'")
    missing.add(u); return v

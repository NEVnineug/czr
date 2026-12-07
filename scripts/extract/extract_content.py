#!/usr/bin/env python3
"""
One-off content migration: converts the saved HTML pages of the original
czr.com.ua (WordPress) into structured JSON used by the static site build.

Usage: python3 -I scripts/extract/extract_content.py <raw_pages_dir> <blog_list.json> <out_content_dir>

The original texts are preserved verbatim; only markup is normalised
(WordPress/VC wrappers removed, headings re-levelled, FAQ / prices / doctor
cards turned into structured data).
"""
import sys, os, re, json
from bs4 import BeautifulSoup, Comment, NavigableString

RAW, BLOG_LIST, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
SITE = 'https://czr.com.ua'

KEEP = {'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'td', 'th',
        'strong', 'b', 'em', 'i', 'a', 'img', 'br', 'blockquote'}

images = {}  # url -> alt


def slug_to_file(path):
    p = path.strip('/')
    return (p.replace('/', '__') if p else 'index') + '.html'


def load(path):
    f = os.path.join(RAW, slug_to_file(path))
    return BeautifulSoup(open(f, encoding='utf-8').read(), 'lxml')


def meta(s):
    t = s.title.get_text(strip=True) if s.title else ''
    d = s.find('meta', attrs={'name': 'description'})
    h1 = s.find('h1')
    return dict(metaTitle=t, metaDesc=(d['content'].strip() if d else ''), h1=(h1.get_text(' ', strip=True) if h1 else ''))


def full_img(url):
    """Return the original upload (without -WxH suffix)."""
    return re.sub(r'-\d{2,4}x\d{2,4}(?=\.(?:jpe?g|png|webp)$)', '', url.strip())


def norm_href(h):
    h = (h or '').strip()
    if h.startswith('http://czr.com.ua'):
        h = 'https://' + h[len('http://'):]
    if h.startswith(SITE):
        h = h[len(SITE):] or '/'
        if not h.endswith('/') and '.' not in h.split('/')[-1] and '#' not in h:
            h += '/'
    return h


def text_of(el):
    return re.sub(r'\s+', ' ', el.get_text(' ', strip=True)).strip()


def extract_faq_items(content):
    """FAQ widget: .faq-item > .faq-question + .faq-answer"""
    faq = []
    for it in content.select('.faq-item'):
        q = it.select_one('.faq-question')
        a = it.select_one('.faq-answer')
        if q and a:
            faq.append(dict(q=text_of(q), a=f'<p>{text_of(a)}</p>'))
    for box in content.select('.faq-items, .faq-item'):
        box.decompose()
    return faq


def extract_doctor_cards(content):
    """Doctor cards embedded in service pages -> list of doctor paths."""
    found = []
    for a in content.find_all('a', href=True):
        h = norm_href(a['href'])
        if h.startswith('/blog/our-clinic/') and h.count('/') == 4 and h not in found:
            found.append(h)
    return found


def clean(node):
    for t in node.find_all(['script', 'style', 'noscript', 'form', 'iframe', 'svg', 'button', 'input', 'select', 'textarea']):
        t.decompose()
    for t in node.select('.single-share-box,.share-buttons,.wpcf7,.post-navigation,.author-info,.comments-area,'
                         '.entry-meta,.vc_btn3-container,.ult-modal-container,.ult_modal,.dt-team-shortcode,'
                         '.team-container,.wf-cell .team-media,.dt-shortcode.team,.post-thumbnail'):
        t.decompose()
    for c in node.find_all(string=lambda x: isinstance(x, Comment)):
        c.extract()
    for t in list(node.find_all(True)):
        if t.parent is None:
            continue
        if t.name == 'h1':
            t.name = 'h2'
        if t.name not in KEEP:
            t.unwrap()
            continue
        attrs = {}
        if t.name == 'a':
            attrs['href'] = norm_href(t.get('href'))
        if t.name == 'img':
            src = t.get('data-src') or t.get('src') or ''
            attrs['src'] = full_img(src)
            attrs['alt'] = (t.get('alt') or '').strip()
            images.setdefault(attrs['src'], attrs['alt'])
        if t.name in ('td', 'th'):
            for k in ('colspan', 'rowspan'):
                if t.get(k):
                    attrs[k] = t[k]
        t.attrs = attrs
        if t.name == 'b':
            t.name = 'strong'
        if t.name == 'i':
            t.name = 'em'
    return node


def tidy_html(html):
    html = re.sub(r'\s*\n\s*', '\n', html)
    html = re.sub(r'<(p|li|strong|em|h\d)>\s*(?:&nbsp;|\xa0|\s)*</\1>', '', html)
    html = re.sub(r'<em></em>', '', html)
    html = html.replace('\xa0', ' ')
    return html.strip()


def wrap_loose_text(soup_frag):
    """Wrap stray top-level text / inline nodes into <p>."""
    body = soup_frag
    new = []
    buf = []

    def flush():
        if buf:
            txt = ''.join(str(x) for x in buf).strip()
            txt = re.sub(r'^(<br/>)+|(<br/>)+$', '', txt).strip()
            if txt and re.sub(r'<[^>]+>', '', txt).strip():
                new.append(f'<p>{txt}</p>')
            buf.clear()
    for ch in list(body.children):
        if isinstance(ch, NavigableString) or ch.name in ('a', 'strong', 'em', 'br', 'img'):
            buf.append(ch)
        else:
            flush()
            new.append(str(ch))
    flush()
    return '\n'.join(new)


def split_faq_by_markers(soup):
    """FAQ written as text: heading 'Часті питання' then '✔️ Question' blocks."""
    faq = []
    head = None
    for h in soup.find_all(['h2', 'h3', 'h4', 'p', 'strong']):
        t = h.get_text(' ', strip=True)
        if re.search(r'(Часті|Поширені)\s+(питання|запитання)', t) and len(t) < 90:
            head = h if h.name != 'strong' else (h.parent if h.parent.name in ('p', 'h2', 'h3', 'h4') else h)
            break
    if not head:
        return faq, None
    sib = head.find_next_sibling()
    cur = None
    remove = [head]
    while sib is not None:
        nxt = sib.find_next_sibling()
        t = sib.get_text(' ', strip=True)
        is_q = t.startswith('✔') or (sib.name in ('h3', 'h4', 'h5') and t.endswith('?'))
        if sib.name == 'h2' and not is_q:
            break
        if is_q:
            cur = dict(q=re.sub(r'^✔️?\s*', '', t).strip(), a='')
            faq.append(cur)
        elif cur is not None:
            cur['a'] += str(sib)
        else:
            break
        remove.append(sib)
        sib = nxt
    if faq:
        for r in remove:
            r.decompose()
    return faq, head


def extract_prices_from_tables(soup):
    rows = []
    for tb in soup.find_all('table'):
        hdr = tb.get_text(' ', strip=True)
        if 'Вартість' not in hdr and 'грн' not in hdr:
            continue
        for tr in tb.find_all('tr'):
            cells = tr.find_all(['td', 'th'])
            if len(cells) < 2:
                continue
            name, price = cells[-2], cells[-1]
            n = re.sub(r'\s*\n\s*', ' ', name.get_text('\n', strip=True)).strip()
            p = re.sub(r'\s*\n\s*', ' / ', price.get_text('\n', strip=True)).strip()
            if n in ('Послуги', 'Послуга') or 'Вартість' in p:
                continue
            # multi-line services (e.g. "1) ... 2) ...") keep line structure
            lines = [x.strip() for x in name.get_text('\n', strip=True).split('\n') if x.strip()]
            plines = [x.strip() for x in price.get_text('\n', strip=True).split('\n') if x.strip()]
            if len(lines) > 1 and len(plines) > 1 and len(lines) == len(plines) + 1:
                rows.append(dict(name=lines[0].rstrip(':'), price='', sub=[dict(name=re.sub(r'^\d\)\s*', '', l), price=pp) for l, pp in zip(lines[1:], plines)]))
            else:
                rows.append(dict(name=re.sub(r'\s+', ' ', ' '.join(lines)), price=p))
        tb.decompose()
    return rows


def add_ids_and_toc(soup):
    toc = []
    used = set()
    for i, h in enumerate(soup.find_all('h2')):
        t = h.get_text(' ', strip=True)
        base = 's' + str(i + 1)
        h['id'] = base
        toc.append(dict(id=base, text=t))
    return toc


def split_lead(soup):
    """Paragraphs before the first heading become the lead."""
    lead = []
    for ch in list(soup.children):
        if isinstance(ch, NavigableString):
            if ch.strip():
                break
            continue
        if ch.name == 'p' and not ch.find('img'):
            lead.append(text_of(ch))
            ch.decompose()
            if len(' '.join(lead)) > 420:
                break
        else:
            break
    return lead


def process_body(content, drop_doctor_blocks=True):
    faq = extract_faq_items(content)
    doctors = extract_doctor_cards(content)
    clean(content)
    html = tidy_html(str(content))
    html = re.sub(r'^<div[^>]*>|</div>$', '', html.strip())
    frag = BeautifulSoup(html, 'lxml')
    body = frag.body or frag
    html = wrap_loose_text(body)
    soup = BeautifulSoup(html, 'lxml').body
    # Remove the embedded doctor-card blocks ("Наші лікарі ...": heading + name links + "Детальніше про доктора")
    if drop_doctor_blocks:
        for a in soup.find_all('a'):
            if a.get_text(strip=True).startswith('Детальніше про доктора'):
                a.decompose()
        for a in list(soup.find_all('a', href=True)):
            if a['href'].startswith('/blog/our-clinic/') and a.parent and a.parent.name == 'body':
                # card: name link + role <p> + excerpt <p>
                nx = a.find_next_sibling()
                for _ in range(2):
                    if nx is not None and nx.name == 'p':
                        n2 = nx.find_next_sibling()
                        nx.decompose()
                        nx = n2
                a.decompose()
        for h in soup.find_all(['h3', 'h4', 'h2']):
            t = h.get_text(' ', strip=True)
            if re.match(r'^(Наші|Наша)\s+(лікар|лікарі|спеціаліст)', t) and len(t) < 60:
                nx = h.find_next_sibling()
                if nx is None or nx.name in ('h2', 'h3', 'h4'):
                    h.decompose()
    prices = extract_prices_from_tables(soup)
    faq2, _ = split_faq_by_markers(soup)
    faq += faq2
    # strip empty anchors used as in-page TOC links in old pages
    for a in soup.find_all('a'):
        if a.get('href', '').startswith('#'):
            a.unwrap()
    # remove empty paragraphs and stray br
    for p in soup.find_all('p'):
        if not p.get_text(strip=True) and not p.find('img'):
            p.decompose()
    # Images inside paragraphs -> standalone figure-like paragraph
    for img in soup.find_all('img'):
        top = img
        while top.parent is not None and top.parent is not soup:
            top = top.parent
        if top is not img:
            img.extract()
            top.insert_before(img)
    # Heading cleanup: emoji prefixes
    for h in soup.find_all(['h2', 'h3', 'h4']):
        for s in h.find_all(string=True):
            s.replace_with(re.sub(r'^[🎯✔️✅☑️]+\s*', '', s))
    # Normalise heading levels: if no h2 but h3s exist, promote
    if not soup.find('h2'):
        for h in soup.find_all('h3'):
            h.name = 'h2'
    for h in soup.find_all(['h5', 'h6']):
        h.name = 'h4'
    for h in soup.find_all(['h2', 'h3', 'h4']):
        for st in h.find_all(['strong', 'em']):
            st.unwrap()
    # A leading illustration becomes the page image; a short tagline right after it is dropped
    image = None
    first = next((c for c in soup.children if not isinstance(c, NavigableString) or c.strip()), None)
    if first is not None and getattr(first, 'name', None) == 'img':
        image = dict(src=first['src'], alt=first.get('alt', ''))
        first.decompose()
        nx = next((c for c in soup.children if not isinstance(c, NavigableString) or c.strip()), None)
        if nx is not None and getattr(nx, 'name', None) == 'p' and len(nx.get_text(strip=True)) < 45:
            nx.decompose()
    lead = split_lead(soup)
    toc = add_ids_and_toc(soup)
    out = ''.join(str(x) for x in soup.children).strip()
    out = re.sub(r'\n{2,}', '\n', out)
    return dict(lead=lead, html=out, toc=toc, faq=faq, prices=prices, doctors=doctors, image=image)


# ---------------------------------------------------------------- services
DIRECTIONS = [
    dict(id='pregnancy', title='Вагітність', short='Планування, ведення та діагностика вагітності',
         hub='/services/vedennia-vahitnosti/', items=[
             '/services/konsultatsiya-genetyka/planuvannia-vahitnosti/', '/diahnostyka-vahitnosti/',
             '/services/vedennia-vahitnosti/', '/services/ultrazvukova-diagnostyka/uzd-pid-chas-vahitnosti-ta-osoblyvosti-kombinovanoho-prenatalnoho-skryninhu/',
             '/services/uzd-skryninh-tretoho-trymestru/', '/doplerometriia-pry-vahitnosti/',
             '/services/ultrazvukova-diagnostyka/biofizychnyj-profil-plodu/', '/kardiotokohrafiia-plodu-kth/',
             '/services/tservikometriia-uzd-shyjky-matky-pry-vahitnosti/',
             '/services/konsultatsiya-ginekologa/vedennia-vahitnosti/']),
    dict(id='genetics', title='Генетика та пренатальна діагностика', short='Консультації генетика, інвазивна та неінвазивна діагностика',
         hub='/services/konsultatsiya-genetyka/', items=[
             '/services/konsultatsiya-genetyka/', '/konsultatsiia-henetyka-onlajn/', '/services/medyko-henetychna-konsultatsiia/',
             '/services/prenatalna-diahnostyka/', '/amniotsentez/', '/services/biopsiia-khorionu/']),
    dict(id='gynecology', title='Гінекологія', short='Профілактика, діагностика та лікування',
         hub='/services/konsultatsiya-ginekologa/', items=[
             '/services/konsultatsiya-ginekologa/', '/services/onlajn-konsultatsiia-hinekoloha/',
             '/services/konsultatsiya-ginekologa/profilaktychnyj-ohliad-v-hinekoloha/', '/services/konsultatsiya-ginekologa/kolposkopiia/',
             '/services/konsultatsiya-ginekologa/biopsiia-shyjky-matky/', '/2000-2/', '/likuvannia-dysplazii-shyjky-matky/',
             '/likuvannia-endometriozu/', '/likuvannia-zakhvoriuvan-shcho-peredaiutsia-statevym-shliakhom/',
             '/likuvannia-virusu-papilomy-liudyny/', '/likuvannia-bakterialnoho-vahinozu/',
             '/likuvannia-porushennia-menstrualnoho-tsyklu/', '/likuvannia-kolpitu/', '/likuvannia-kisty-iaiechnyka/',
             '/services/lazerne-vydalennia-kondylom/', '/services/vvedennia-ta-vydalennia-spirali-u-lvovi/']),
    dict(id='ultrasound', title='Ультразвукова діагностика', short='УЗД для жінок, чоловіків і дітей',
         hub='/services/ultrazvukova-diagnostyka/', items=[
             '/services/ultrazvukova-diagnostyka/', '/services/ultrazvukova-diagnostyka/uzd-v-hinekolohii/', '/folikulometriia-u-lvovi/',
             '/services/ultrazvukova-diagnostyka/uzd-molochnykh-zaloz/', '/services/ultrazvukova-diagnostyka/uzd-shchytovydnoi-zalozy/',
             '/services/ultrazvukova-diagnostyka/uzd-vnutrishnikh-orhaniv-vazhlyvyj-napriam-diialnosti-tsentru-zdorov-ia-rodyny/',
             '/services/ultrazvukova-diagnostyka/uzd-v-urolohii/', '/uzd-prostaty-peredmikhurovoi-zalozy-u-lvovi/',
             '/services/uzd-dytyny-nejrosonohrafiia-kulshovi-suhloby-kolinni-suhloby/']),
    dict(id='endocrinology', title='Ендокринологія', short='Консультація ендокринолога',
         hub='/konsultatsiia-endokrynoloha/', items=['/konsultatsiia-endokrynoloha/']),
    dict(id='rheumatology', title='Ревматологія', short='Діагностика та лікування захворювань суглобів',
         hub='/services/revmatolog/', items=['/services/revmatolog/', '/likuvannia-revmatoidnoho-artrytu/',
                                             '/likuvannia-reaktyvnoho-artrytu/', '/likuvannia-osteoartrozu/']),
    dict(id='urology', title='Урологія', short='Консультація уролога', hub='/services/urolog/', items=['/services/urolog/']),
]

# Short navigation labels (from the original site menu)
NAV = {}
orig_menu = load('/')
for a in orig_menu.select('#primary-menu a'):
    NAV[norm_href(a.get('href'))] = a.get_text(' ', strip=True)
NAV['/services/tservikometriia-uzd-shyjky-matky-pry-vahitnosti/'] = 'Цервікометрія'
NAV['/services/konsultatsiya-ginekologa/vedennia-vahitnosti/'] = 'Ведення вагітності у гінеколога'
NAV['/uzd-prostaty-peredmikhurovoi-zalozy-u-lvovi/'] = 'УЗД простати'
NAV['/services/ultrazvukova-diagnostyka/'] = 'Ультразвукова діагностика'
NAV['/services/medyko-henetychna-konsultatsiia/'] = 'Медико-генетична консультація'

services = []
for d in DIRECTIONS:
    for path in d['items']:
        s = load(path)
        m = meta(s)
        content = s.find(id='content')
        body = process_body(content)
        rec = dict(path=path, direction=d['id'], label=NAV.get(path, m['h1']), **m, **body)
        services.append(rec)

# --------------------------------------------------------------- doctors
doctors = []
home = load('/')
order = []
for a in home.find_all('a', href=True):
    h = norm_href(a['href'])
    if h.startswith('/blog/our-clinic/') and h.count('/') == 4 and h not in order:
        order.append(h)
roles = {}
txt_home = home.find(id='content') or home
for card_name in home.find_all(string=True):
    pass
# roles from home listing: name followed by role text
cleaned_home = text_of(home.find(id='main') or home)
for path in order:
    s = load(path)
    m = meta(s)
    art = s.find(id='content')
    img = None
    for i in art.find_all('img'):
        img = full_img(i.get('data-src') or i.get('src'))
        break
    # prefer the largest available photo from home listing
    name = m['h1']
    role = ''
    mm = re.search(re.escape(name) + r'\s+(.{3,60}?)\s+Детальніше про доктора', cleaned_home)
    if mm:
        role = mm.group(1).strip()
    clean(art)
    soup = BeautifulSoup(tidy_html(str(art)), 'lxml').body
    soup = BeautifulSoup(wrap_loose_text(soup.find('article') or soup), 'lxml').body
    ps = soup.find_all('p')
    headline = ''
    for p in ps[:3]:
        t = text_of(p)
        if t.replace('–', '-').replace(' ', '') == name.replace('–', '-').replace(' ', ''):
            p.decompose()
            continue
        if not headline and t:
            headline = t
            p.decompose()
            break
    for i in soup.find_all('img'):
        i.decompose()
    for p in soup.find_all('p'):
        if not p.get_text(strip=True):
            p.decompose()
    for h in soup.find_all(['h2', 'h3', 'h5', 'h6']):
        h.name = 'h4'
    bio = ''.join(str(x) for x in soup.children).strip()
    bio = re.sub(r'\n{2,}', '\n', bio)
    if img:
        images.setdefault(img, name)
    doctors.append(dict(path=path, name=name, role=role, headline=headline, photo=img, bio=bio,
                        metaTitle=m['metaTitle'], metaDesc=m['metaDesc']))

# Tag doctors by direction using role + headline + bio keywords
for d in doctors:
    t = (d['role'] + ' ' + d['headline']).lower()
    tags = []
    if 'ультразвук' in t: tags.append('ultrasound')
    if 'гінеколог' in t: tags.append('gynecology')
    if 'генетик' in t: tags.append('genetics')
    if 'ревматолог' in t: tags.append('rheumatology')
    if 'ендокринолог' in t: tags.append('endocrinology')
    if 'уролог' in t and 'урологі' not in t: tags.append('urology')
    d['tags'] = tags

# --------------------------------------------------------------- blog
blist = json.load(open(BLOG_LIST, encoding='utf-8'))
blog = []
for b in blist:
    path = norm_href(b['url'])
    s = load(path)
    m = meta(s)
    content = s.find(id='content')
    body = process_body(content)
    thumb = full_img(b['img']) if b.get('img') else None
    if thumb:
        images.setdefault(thumb, b['title'])
    blog.append(dict(path=path, title=b['title'], thumb=thumb, **m, **body))

# --------------------------------------------------------------- prices
s = load('/price/')
content = s.find(id='content')
for t in content.find_all(['script', 'style']):
    t.decompose()
cats = []
cur = None
for el in content.find_all(['div', 'table', 'p'], recursive=False):
    if el.name == 'div' and not el.get('class') and text_of(el):
        cur = dict(title=text_of(el), note='', rows=[])
        cats.append(cur)
    elif el.name == 'p' and cur is not None and not cur['rows']:
        t = text_of(el)
        if t:
            cur['note'] = t
    elif el.name == 'table' and cur is not None:
        frag = BeautifulSoup(str(el), 'lxml')
        cur['rows'] = extract_prices_from_tables(frag)
prices = cats

# --------------------------------------------------------------- gallery
s = load('/fotohalereia/')
gallery = []
for a in s.select('#content a[href$=".jpg"], #content a[href$=".jpeg"], #content a[href$=".png"]'):
    u = norm_href(a['href'])
    u = SITE + u if u.startswith('/') else u
    img = a.find('img')
    alt = (img.get('alt') if img else '') or '«Центр здоров’я родини» клініка Лотоцьких'
    if u not in [g['src'] for g in gallery]:
        gallery.append(dict(src=full_img(u), alt=alt))
        images.setdefault(full_img(u), alt)
if not gallery:
    for i in s.select('#content img'):
        u = full_img(i.get('data-src') or i.get('src'))
        gallery.append(dict(src=u, alt=i.get('alt', '')))
        images.setdefault(u, i.get('alt', ''))

# --------------------------------------------------------------- home texts (verbatim, for reuse)
home_c = load('/').find(id='content')
faq_home = extract_faq_items(home_c)

os.makedirs(OUT, exist_ok=True)
for img in ['https://czr.com.ua/wp-content/uploads/2018/03/czr-top.png']:
    images.setdefault(img, 'Центр здоров’я родини')


def dump(name, data):
    json.dump(data, open(os.path.join(OUT, name), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


dump('directions.json', DIRECTIONS)
dump('services.json', services)
dump('doctors.json', doctors)
dump('blog.json', blog)
dump('prices.json', prices)
dump('gallery.json', gallery)
dump('home-faq.json', faq_home)
dump('images-manifest.json', images)
print('services', len(services), 'doctors', len(doctors), 'blog', len(blog), 'price cats', len(prices),
      'gallery', len(gallery), 'images', len(images))

# --------------------------------------------------------------- extra pages (services hub text, home SEO text)
extra = {}
s = load('/services/')
extra['services'] = process_body(s.find(id='content'), drop_doctor_blocks=True)
s = load('/')
hc = s.find(id='content')
for t in hc.select('.faq-items, .faq-item'):
    t.decompose()
extra['home'] = process_body(hc)
dump('pages-extra.json', extra)

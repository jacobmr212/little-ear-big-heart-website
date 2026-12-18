"""Build /es/ and /fr/ copies of every page from the English HTML and js/i18n.js.
Run from the repo root:  python3 .build/build_i18n.py
Edit the English pages and js/i18n.js, then run this. Never edit es/ or fr/ by hand."""
import json, re, os
from bs4 import BeautifulSoup

SITE = 'https://www.littleearbigheart.com'
PAGES = ['index.html', 'about-microtia.html', 'support-groups.html', 'educational-resources.html', 'privacy.html']
LANGS = ['en', 'es', 'fr']
LOCALE = {'en': 'en_US', 'es': 'es_ES', 'fr': 'fr_FR'}
DESC = {
 'index.html': {
  'en': "Little Ear, Big Heart is a gentle picture book about microtia and being perfectly you, plus free help for families: first steps, support groups and school tips.",
  'es': "Oreja pequeña, corazón grande es un cuento sobre la microtia y sobre ser uno mismo, con ayuda gratis para familias: primeros pasos, grupos de apoyo y consejos para la escuela.",
  'fr': "Petite oreille, grand cœur est un album tendre sur la microtie et l’acceptation de soi, avec une aide gratuite pour les familles : premières étapes, associations et conseils pour l’école."},
 'about-microtia.html': {
  'en': "Just found out your child has microtia? First steps, hearing tests, questions to ask the doctor, and what to say when people ask.",
  'es': "¿Acaba de saber que su hijo tiene microtia? Primeros pasos, pruebas auditivas, preguntas para el médico y qué decir cuando la gente pregunta.",
  'fr': "Vous venez d’apprendre que votre enfant a une microtie ? Premières étapes, bilan auditif, questions pour le médecin et que répondre aux questions des autres."},
 'support-groups.html': {
  'en': "Support groups and communities for families of children with microtia and atresia, in English, Spanish and French, plus messages you can copy and send.",
  'es': "Grupos de apoyo y comunidades para familias de niños con microtia y atresia, en inglés, español y francés, con mensajes listos para copiar y enviar.",
  'fr': "Groupes de soutien et associations pour les familles d’enfants avec une microtie ou une atrésie, en anglais, espagnol et français, avec des messages prêts à envoyer."},
 'privacy.html': {
  'en': "How Little Ear, Big Heart handles your information: what we collect through the guide and contact forms, who processes it, and how to ask us to delete it.",
  'es': "Cómo trata Oreja pequeña, corazón grande sus datos: qué recopilamos con los formularios, quién los procesa y cómo pedirnos que los borremos.",
  'fr': "Comment Petite oreille, grand cœur traite vos données : ce que nous collectons via les formulaires, qui les traite et comment en demander la suppression."},
 'educational-resources.html': {
  'en': "Help your child with microtia at school: a ready-to-send teacher letter, classroom tips, books and activities about kindness and differences.",
  'es': "Ayude a su hijo con microtia en la escuela: una carta lista para la maestra, consejos para el aula, libros y actividades sobre la amabilidad y las diferencias.",
  'fr': "Aidez votre enfant avec une microtie à l’école : une lettre prête pour l’enseignant, des astuces pour la classe, des livres et activités sur la bienveillance et la différence."},
}

def url(lang, page):
    pre = '' if lang == 'en' else lang + '/'
    return f"{SITE}/{pre}{'' if page == 'index.html' else page}"

js = open('js/i18n.js', encoding='utf-8').read()
T = json.loads(js[js.index('=') + 1:].rstrip().rstrip(';'))

def is_asset(v):
    return bool(v) and not re.match(r'^(https?:|mailto:|tel:|#|/|\.\./|data:)', v) and (
        v.startswith(('css/', 'js/', 'images/')) or v.split('?')[0].endswith('.pdf'))

def frag(html):
    return BeautifulSoup(html, 'html.parser')

def title_for(page, lang):
    t = T[lang]
    key = re.search(r'<body[^>]*data-title-key="([^"]+)"', SRC[page])
    return t.get(key.group(1) if key else 'title') or t['title']

def esc(v):
    return v.replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;')

BOOK = {'en': 'Little Ear, Big Heart', 'es': 'Oreja pequeña, corazón grande', 'fr': 'Petite oreille, grand cœur'}
EDITIONS = [('en', 'https://a.co/d/01pvz0no'), ('es', 'https://www.amazon.com/dp/B0HTHZYK35'), ('fr', 'https://www.amazon.fr/dp/B0HWD3D35S')]

def book_ld(lang):
    ed = [{"@type": "Book", "name": BOOK[L], "bookEdition": "Revised edition (2026)", "inLanguage": L, "url": u,
           "potentialAction": {"@type": "ReadAction", "target": u}} for L, u in EDITIONS]
    ed.append({"@type": "Book", "name": BOOK["en"], "bookEdition": "First edition (2023)", "inLanguage": "en",
               "url": "https://www.amazon.com/dp/B0C9S7QZJ7"})
    data = {"@context": "https://schema.org", "@type": "Book", "name": BOOK[lang], "inLanguage": lang,
            "url": url(lang, 'index.html'), "image": f"{SITE}/{T[lang]['cover']}",
            "description": DESC['index.html'][lang],
            "author": {"@type": "Person", "name": "Jacob Rosales"},
            "illustrator": {"@type": "Person", "name": "Endar N."},
            "typicalAgeRange": "3-7", "genre": "Children's picture book",
            "about": {"@type": "Thing", "name": "Microtia"}, "workExample": ed}
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + '</script>'

def set_head(text, lang, page):
    """Text-level head edits, so the English source keeps its formatting."""
    title = title_for(page, lang)
    tags = [f'<link rel="canonical" href="{url(lang, page)}">']
    tags += [f'<link rel="alternate" hreflang="{L}" href="{url(L, page)}">' for L in LANGS]
    tags += [f'<link rel="alternate" hreflang="x-default" href="{url("en", page)}">',
             '<meta property="og:type" content="website">',
             f'<meta property="og:title" content="{esc(title)}">',
             f'<meta property="og:description" content="{esc(DESC[page][lang])}">',
             f'<meta property="og:url" content="{url(lang, page)}">',
             f'<meta property="og:image" content="{SITE}/{T[lang]["cover"]}">',
             f'<meta property="og:locale" content="{LOCALE[lang]}">',
             '<meta name="twitter:card" content="summary_large_image">']
    if page == 'index.html':
        tags.append(book_ld(lang))
    block = '    <!-- i18n-head -->\n' + ''.join(f'    {x}\n' for x in tags) + '    <!-- /i18n-head -->\n'
    text = re.sub(r'    <!-- i18n-head -->\n.*?<!-- /i18n-head -->\n', '', text, flags=re.S)
    text = re.sub(r'(<title>)(.*?)(</title>\n)', lambda m: m.group(1) + esc(title).replace('&quot;', '"') + m.group(3) + block, text, count=1, flags=re.S)
    text = re.sub(r'(<meta name="description" content=")[^"]*(")', lambda m: m.group(1) + esc(DESC[page][lang]) + m.group(2), text, count=1)
    text = re.sub(r'<html lang="[a-z]+">', f'<html lang="{lang}">', text, count=1)
    return text

def render(page, lang):
    text = set_head(SRC[page], lang, page)
    if lang == 'en':
        return text
    soup = BeautifulSoup(text, 'html.parser')
    t = T[lang]
    pre = '../'
    for el in soup.select('[data-i18n]'):
        v = t.get(el['data-i18n'])
        if v is not None:
            el.clear(); el.append(frag(v))
    for el in soup.select('[data-i18n-ph]'):
        el['placeholder'] = t[el['data-i18n-ph']]
    for el in soup.select('[data-cover]'):
        el['src'] = t['cover']; el['alt'] = t['alt_cover']
    for el in soup.select('[data-i18n-href]'):
        v = t.get(el['data-i18n-href'])
        if v:
            el['href'] = v
            if v.startswith('#'): el.attrs.pop('target', None)
            else: el['target'] = '_blank'
    for el in soup.select('[data-guide]'):
        el['href'] = t['guide']
    lab = soup.find(id='currentLang')
    if lab: lab.string = lang.upper()
    for el in soup.find_all(True):
        for a in ('src', 'href'):
            if el.has_attr(a) and is_asset(el[a]):
                el[a] = pre + el[a]
    return str(soup)

SRC = {p: open(p, encoding='utf-8').read() for p in PAGES}

for lang in LANGS:
    if lang != 'en': os.makedirs(lang, exist_ok=True)
    for page in PAGES:
        out = page if lang == 'en' else f'{lang}/{page}'
        html = render(page, lang)
        open(out, 'w', encoding='utf-8').write(html)

sm = ['<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
for page in PAGES:
    for lang in LANGS:
        sm.append(f'  <url><loc>{url(lang, page)}</loc>')
        for L in LANGS:
            sm.append(f'    <xhtml:link rel="alternate" hreflang="{L}" href="{url(L, page)}"/>')
        sm.append(f'    <xhtml:link rel="alternate" hreflang="x-default" href="{url("en", page)}"/>')
        sm.append('  </url>')
sm.append('</urlset>')
open('sitemap.xml', 'w').write('\n'.join(sm) + '\n')
open('robots.txt', 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n')
print('built', len(PAGES) * len(LANGS), 'pages')

"""Builds the tracker page from its parts.

  python3 build.py                          index.html, the private tracker published as the artifact
  python3 build.py --share SNAP.json OUT    a read-only copy for colleagues, with the record built in
  python3 build.py --public SNAP.json OUT   the public preview: the share copy plus Method, without internal fields
  add --no-corridor to any of these to leave out the Knowledge base corridor
  add --feedback to the public build to bring back Feedback (GitHub issues) in the site's bar
  add --site to the public build for Accelerate Europe's website: the same page, open to search engines
  python3 build.py --export SNAP.json OUT.json   the public record alone, as the website's repository holds it

shell.html  markup and styles, with /*MAPCSS*/, /*GEO*/ and /*APP*/ markers
map.css     styles of the Map tab
ae.css      Accelerate Europe's shared design language, read last
geo.json    land and borders, from `node geo.mjs`
app.js      the tracker's script, with a /*MAP*/ marker where map.js goes

SNAP.json holds {asof, runs, figures, developments, sites}, each a map of document id to document,
developments limited to approved ones. The copy has no database and cannot write.
"""
import datetime, json, re, sys
shell = open('shell.html', encoding='utf-8').read()
app = open('app.js', encoding='utf-8').read()
geo = json.load(open('geo.json', encoding='utf-8'))
for marker, text in [('/*MAPCSS*/', shell), ('/*GEO*/null', shell), ('/*APP*/', shell), ('/*MAP*/', app)]:
    assert text.count(marker) == 1, marker
# --no-corridor leaves out the Knowledge base corridor (cr.js, cr.css and the list/books toggle),
# for a copy that should not show it yet.
corridor = '--no-corridor' not in sys.argv
feedback = '--feedback' in sys.argv
site = '--site' in sys.argv
sys.argv = [a for a in sys.argv if a not in ('--no-corridor', '--feedback', '--site')]
if not corridor:
    shell, n = re.subn(r'<div class="segc kview" id="kView".*?</button></div>', '', shell, count=1, flags=re.S)
    assert n == 1, 'kView toggle'
app = app.replace('/*MAP*/', open('map.js', encoding='utf-8').read() + open('tr.js', encoding='utf-8').read() + open('kb.js', encoding='utf-8').read() + (open('cr.js', encoding='utf-8').read() if corridor else '') + open('co.js', encoding='utf-8').read())
out = (shell.replace('/*MAPCSS*/', open('map.css', encoding='utf-8').read() + (open('cr.css', encoding='utf-8').read() if corridor else '') + open('ae.css', encoding='utf-8').read())
            .replace('/*GEO*/null', json.dumps(geo, separators=(',', ':')))
            .replace('/*APP*/', app))
target = 'index.html'
SITE_URL = 'https://distributed-training.accelerate-europe.org/'
if len(sys.argv) > 1 and sys.argv[1] in ('--share', '--public', '--export'):
    public = sys.argv[1] in ('--public', '--export')
    snap = json.load(open(sys.argv[2], encoding='utf-8'))
    keep = {k: snap[k] for k in ('asof', 'runs', 'figures', 'developments', 'sites')}
    keep['rules'] = snap.get('rules', {})
    keep['concepts'] = snap.get('concepts', {})
    keep['companies'] = snap.get('companies', {})
    keep['frontier'] = snap.get('frontier', {})
    keep['developments'] = {k: v for k, v in keep['developments'].items() if v.get('status') == 'approved'}
    # Inbox items that proposed a run, a rule or a company are working material, never news.
    keep['developments'] = {k: v for k, v in keep['developments'].items() if not re.match(r'(Run|Rule|Rule update|Company|Company update):\s', v.get('title', ''), re.I)}
    keep['runs'] = {k: v for k, v in keep['runs'].items() if v.get('scope') not in ('out', 'pending')}
    # The review field records how a source was read; it stays in the private tracker.
    for col in ('runs', 'figures', 'developments', 'rules', 'concepts', 'companies', 'frontier'):
        for v in keep[col].values():
            v.pop('review', None)
    # A rule or company draft waiting in the Inbox is working material, not part of the record.
    for v in keep['developments'].values():
        v.pop('ruleDraft', None)
        v.pop('companyDraft', None)
    # Fields that record the scan's review, not the record: dropped from every copy that leaves the tracker.
    for v in keep['developments'].values():
        for f in ('pred', 'predWhy', 'by', 'via'):
            v.pop(f, None)
    for v in keep['runs'].values():
        if v.get('dev') not in keep['developments']:
            v.pop('dev', None)
    if public:
        for v in keep['runs'].values():
            for f in ('scope', 'scopeNote'):
                v.pop(f, None)
    if sys.argv[1] == '--export':
        # The record exactly as the public page carries it, for the website's repository (data/record.json).
        open(sys.argv[3], 'w', encoding='utf-8').write(json.dumps(keep, ensure_ascii=False, indent=1) + '\n')
        print(sys.argv[3], sum(len(keep[c]) for c in keep if isinstance(keep[c], dict)), 'documents')
        sys.exit(0)
    data = json.dumps(keep, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    cls = '"share","public"' if public else '"share"'
    inject = '<script>window.__SNAP=' + data + ';document.documentElement.classList.add(' + cls + ');</script>\n'
    out = out.replace('<script>window.__GEO=', inject + '<script>window.__GEO=', 1)
    if public:
        # The team link is unlisted: search engines are asked not to list it. The copy for Accelerate Europe's
        # website (--site, since 30 November 2026) leaves the request out, so the page there can be found.
        assert out.count('<meta charset') == 1
        # What a shared link shows: a description, a preview card and Accelerate Europe's icon, copied from its website
        # (accelerate-europe-website/favicon), since 30 November 2026.
        import base64, html as H
        desc = ('A record of AI training runs carried out across distant data centres or by several owners, the companies '
                'building their software and networks, the regulation that bears on them and the trends they show. '
                'Curated by Accelerate Europe.')
        ico = lambda f: 'data:image/png;base64,' + base64.b64encode(open('icons/' + f, 'rb').read()).decode()
        head = ('<meta name="description" content="%s">\n<meta property="og:type" content="website">\n'
                '<meta property="og:site_name" content="Accelerate Europe">\n<meta property="og:title" content="Distributed Training Tracker">\n'
                '<meta property="og:description" content="%s">\n<meta property="og:url" content="%s">\n<meta name="twitter:card" content="summary">\n'
                '<link rel="icon" type="image/png" sizes="96x96" href="%s">\n<link rel="apple-touch-icon" sizes="180x180" href="%s">\n'
                % (H.escape(desc), H.escape(desc), SITE_URL, ico('favicon-96x96.png'), ico('apple-touch-icon.png')))
        out = out.replace('<meta charset', head + '<meta charset', 1).replace(head + '<meta charset="utf-8">', '<meta charset="utf-8">\n' + head, 1)
        if not site:
            out = out.replace('<meta charset', '<meta name="robots" content="noindex, nofollow">\n<meta charset', 1)
        # Citations link to the website (CITE_URL in app.js, since 30 November 2026), where the team link now forwards.
        # Feedback as GitHub issues in the preview repository, only with --feedback since 30 November 2026;
        # it sits in the site's bar beside the appearance button.
        if feedback:
            fb = open('fb.js', encoding='utf-8').read()
            th = '<button type="button" class="themebtn"'
            assert '</script' not in fb and out.count('</body>') == 1 and out.count(th) == 1
            out = out.replace(th, '<button type="button" class="fbbtn" data-fb>Feedback <span class="n" id="fbCount"></span></button>' + th, 1)
            out = out.replace('</body>', '<script>\n' + fb + '</script>\n</body>')
    sig = 'Director of Compute and Security Research, Accelerate Europe</span></p>'  # the page footers; the map draws its own
    d0 = datetime.date.fromisoformat(keep['asof'])
    out = out.replace(sig, sig[:-4] + '<span>Record as of %d %s %d</span></p>' % (d0.day, d0.strftime('%B'), d0.year))
    target = sys.argv[3]
open(target, 'w', encoding='utf-8').write(out)
print(target, len(out.encode()), 'bytes')

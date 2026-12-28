#!/usr/bin/env python3
"""Read-only Biozoe HTTP acceptance. Does not prove browser or physical install."""
import json, sys, urllib.request, urllib.parse, urllib.error
from html.parser import HTMLParser
from datetime import datetime, timezone

SITE = 'https://biozoe.aifreedomtrust.com/'
OLD = 'https://aifreedomtrustfederation.github.io/biozone-harmony-boost/'
HOST = urllib.parse.urlsplit(SITE).netloc

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

class Assets(HTMLParser):
    def __init__(self):
        super().__init__(); self.assets = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'script' and a.get('src'):
            self.assets.append(('js', a['src']))
        if tag == 'link' and a.get('href'):
            for kind in ('stylesheet', 'modulepreload', 'manifest'):
                if kind in a.get('rel','').lower().split():
                    self.assets.append(({'stylesheet':'css','modulepreload':'js','manifest':'manifest'}[kind], a['href']))

def fetch(url, opener):
    try:
        with opener.open(urllib.request.Request(url, headers={'User-Agent':'BiozoeAcceptance/2.0','Cache-Control':'no-cache'}), timeout=20) as r:
            body = r.read(16*1024*1024+1)
            if len(body)>16*1024*1024: raise ValueError('response exceeds 16 MiB')
            return r.status, r.geturl(), r.headers.get_content_type(), body, r.headers.get('Location','')
    except urllib.error.HTTPError as e:
        return e.code, e.geturl(), e.headers.get_content_type(), b'', e.headers.get('Location','')

def canonical(url):
    p=urllib.parse.urlsplit(url)
    return p.scheme=='https' and p.netloc==HOST and not p.username

def check_assets(html, base):
    p = Assets()
    p.feed(html.decode("utf-8"))
    return {(kind, urllib.parse.urljoin(base, raw)) for kind, raw in p.assets}

def origin_check(found, missing=()):
    unexpected = sorted(url for _, url in found if not canonical(url))
    if unexpected:
        raise ValueError("noncanonical assets: " + ", ".join(unexpected))
    if missing or not any(k == "js" for k, _ in found) or not any(k == "css" for k, _ in found):
        raise ValueError("missing entry JavaScript or stylesheet: " + ", ".join(missing))
    return {"verified": len(found)}

def mime_check(found, get):
    # Always run independently of the origin policy. Never fetch foreign assets.
    types = {"js": {"application/javascript", "text/javascript", "application/x-javascript"},
             "css": {"text/css"}, "manifest": {"application/manifest+json", "application/json"}}
    first_party = sorted((kind, url) for kind, url in found if canonical(url))
    failures = []
    for kind, url in first_party:
        try:
            get(url, types[kind])
        except Exception as exc:
            failures.append(f"{url}: {exc}")
    if not any(k == "js" for k, _ in first_party) or not any(k == "css" for k, _ in first_party):
        failures.append("missing first-party JavaScript or stylesheet")
    if failures:
        raise ValueError("; ".join(failures))
    return {"verified": len(first_party), "urls": [url for _, url in first_party]}

def main():
    rows=[]; opener=urllib.request.build_opener(); direct=urllib.request.build_opener(NoRedirect())
    def run(name, fn):
        try: detail=fn(); rows.append({'check':name,'status':'PASS','detail':detail})
        except Exception as e: rows.append({'check':name,'status':'FAIL','detail':str(e)})
    def need(ok, message):
        if not ok: raise ValueError(message)
    def get(url, types, asset_opener=opener):
        s, final, mime, body, _=fetch(url,asset_opener)
        need(s==200 and canonical(final) and mime in types and bool(body), f'{s} {mime} {final}')
        return body, final
    def redirect(url):
        s,_,_,_,loc=fetch(url,direct)
        need(s in (301,302,303,307,308) and bool(loc), f'expected redirect; got {s} {loc}')
        body,final=get(url,{'text/html'}); need(urllib.parse.urlsplit(final).path=='/', f'wrong destination: {final}')
        return f'{s} -> {final}'
    run('HTTP to HTTPS',lambda:redirect(SITE.replace('https:','http:',1)))
    run('legacy GitHub Pages redirect',lambda:redirect(OLD))
    pages={}
    for path in ('','mysterion/','tokenomics/','wallet/','privacy-policy/'):
        def page(path=path):
            body, final=get(urllib.parse.urljoin(SITE,path),{'text/html'}); pages[path]=(body,final)
            need(urllib.parse.urlsplit(final).path.rstrip('/')==('/'+path).rstrip('/'),f'wrong path: {final}')
            return final
        run('HTML /'+path,page)
    found, missing = set(), []
    for body, final in pages.values():
        page_assets = check_assets(body, final)
        found.update(page_assets)
        if not {"js", "css"}.issubset({k for k, _ in page_assets}):
            missing.append(final)
    run("same-origin entry assets", lambda: origin_check(found, missing))
    run("first-party entry asset MIME (independent)",
        lambda: mime_check(found, lambda url, types: get(url, types, direct)))
    def manifest():
        body,final=get(SITE+'manifest.webmanifest',{'application/manifest+json','application/json'}); m=json.loads(body)
        need(m.get('display')=='standalone','display is not standalone')
        for key in ('start_url','scope'):
            need(urllib.parse.urljoin(final,m[key])==SITE,f'wrong {key}')
        icons=m.get('icons',[]); need(any(i.get('sizes')=='192x192' for i in icons) and any(i.get('sizes')=='512x512' for i in icons),'missing required icon sizes')
        for i in icons:
            url=urllib.parse.urljoin(final,i['src']); need(canonical(url),'noncanonical icon'); get(url,{'image/png','image/svg+xml'})
        return {'name':m.get('name'),'icons':len(icons)}
    run('PWA manifest and icons',manifest)
    run('service worker script',lambda: {'bytes':len(get(SITE+'sw.js',{'application/javascript','text/javascript','application/x-javascript'})[0])})
    report={'checked_at':datetime.now(timezone.utc).isoformat(),'site':SITE,'checks':rows,'browser_acceptance':'NOT_RUN','physical_install':'NOT_RUN'}
    print(json.dumps(report,indent=2)); return int(any(r['status']!='PASS' for r in rows))

if __name__=='__main__': sys.exit(main())

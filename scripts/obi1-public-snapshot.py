#!/usr/bin/env python3
"""Convert a bounded public WordPress JSON snapshot to plain, executable-markup-free reference records.
No user/account/comment metadata is collected. Files are intentionally local inputs.
"""
import html, json, sys, re, base64
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, urljoin, unquote

class PublicHTML(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.text=[]; self.links=[]; self.media=[]; self.skip=0
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag in ('script','style','iframe','object','embed','svg','form'):
            self.skip += 1; return
        if self.skip: return
        if tag in ('p','div','section','article','li','ul','ol','h1','h2','h3','h4','h5','h6','br','tr','blockquote','pre','hr'):
            self.text.append('\n')
        if tag == 'li': self.text.append('• ')
        if tag == 'a' and a.get('href'): self._url(a['href'], self.links)
        if tag == 'img':
            for src in (a.get('src'), a.get('data-src')):
                if src: self._url(src,self.media)
            if a.get('alt'): self.text.append(' [Image: '+a['alt']+'] ')
    def handle_startendtag(self,tag,attrs):
        self.handle_starttag(tag,attrs)
        if tag in ('script','style','iframe','object','embed','svg','form'): self.handle_endtag(tag)
    def handle_endtag(self,tag):
        if tag in ('script','style','iframe','object','embed','svg','form'):
            self.skip=max(0,self.skip-1); return
        if not self.skip and tag in ('p','div','section','article','li','ul','ol','h1','h2','h3','h4','h5','h6','tr','blockquote','pre'):
            self.text.append('\n')
    def handle_data(self,data):
        if not self.skip: self.text.append(data)
    def _url(self,raw,arr):
        u=urljoin('https://obi1.quantumohi.com/', raw.strip()); p=urlparse(u)
        if p.scheme=='https' and p.hostname and not p.username and not p.password and not p.query and u not in arr and len(u)<2000: arr.append(u)
    def result(self):
        source=''.join(self.text)
        source=re.sub(r'\[/?(?:vc_[a-zA-Z0-9_]+|woocommerce_[a-zA-Z0-9_]+|woodmart_[a-zA-Z0-9_]+|basel_[a-zA-Z0-9_]+|rev_slider[a-zA-Z0-9_]*|contact-form-7)\b[^\]]*\]', '', source)
        return [re.sub(r'[\t ]+', ' ', line).strip() for line in source.splitlines() if line.strip()]

def read(path):
    return json.loads(path.read_text())

def rec(x,kind):
    parser=PublicHTML()
    raw=x['content']['rendered']
    if x['slug']=='obi-1-hero-animation':
        encoded=max(re.findall(r'[A-Za-z0-9+/]{3000,}={0,2}',raw), key=len)
        raw=unquote(base64.b64decode(encoded).decode('utf-8'))
    parser.feed(raw)
    media_ids=set()
    for match in re.finditer(r'(?:parallax_image|image|images)=["“”]([0-9, ]+)["“”″]',html.unescape(raw)):
        media_ids.update(int(n) for n in re.findall(r'\d+',match.group(1)))
    body=parser.result()
    chrome=kind=='page' and x['slug'] in {'shop','tracking-order','wishlist','compare','shop-collections','shop-instagram','blog','pages','my-account-2','checkout-2','cart-2','shop-2'}
    state='Legacy shell excluded' if chrome else 'Empty source' if not body else 'Source template' if any('Add your verified details, diagrams' in line for line in body) else 'Published historical content'
    if chrome: body=[]; parser.links=[]; parser.media=[]; media_ids=set()
    return dict(state=state,parent=x.get('parent') or None,mediaIds=sorted(media_ids),kind=kind,id=x['id'],slug=x['slug'],title=html.unescape(x['title']['rendered']),date=x['date'],source=x['link'],
                body=body,links=parser.links,media=parser.media,categories=x.get('categories',[]),
                tags=x.get('tags',[]),featuredMedia=x.get('featured_media') or None)

def main():
    origin=Path(sys.argv[1]); dest=Path(sys.argv[2]); dest.mkdir(parents=True,exist_ok=True)
    posts=read(origin/'obi1-public-post-index.json')+read(origin/'posts-page2.json')
    assert len(posts)==163 and len({x['id'] for x in posts})==163, 'post snapshot incomplete'
    if (origin/'posts-meta1.json').exists():
        meta={x['id']:x for x in read(origin/'posts-meta1.json')}
        for x in posts:
            if x['id'] in meta: x.update(meta[x['id']])
    records=[rec(x,'post') for x in posts if not x['content'].get('protected')]
    assert len(records)==163
    for ix in range(0,len(records),40):
        (dest/f'posts-{ix//40+1}.json').write_text(json.dumps(records[ix:ix+40],ensure_ascii=False,separators=(',',':'))+'\n')
    for ix,name in enumerate(['pages','categories','media']):
        path=origin/(name+'.json')
        if not path.exists(): continue
        j=read(path)
        if name=='pages':
            j+=read(origin/'pages-page2.json')
            assert len(j)==141 and len({x['id'] for x in j})==141
            j=[rec(x,'page') for x in j if not x['content'].get('protected')]
            assert len(j)==141
            for ix in range(0,len(j),25):
                (dest/f'pages-{ix//25+1}.json').write_text(json.dumps(j[ix:ix+25],ensure_ascii=False,separators=(',',':'))+'\n')
            (dest/'pages.json').unlink(missing_ok=True)
            continue
        elif name=='categories':
            j=[dict(id=x['id'],slug=x['slug'],name=html.unescape(x['name']),parent=x['parent'],count=x['count'],source=x['link']) for x in j]
        else:
            j+=read(origin/'media-page2.json')+read(origin/'media-page3.json')
            assert len(j)==219 and len({x['id'] for x in j})==219, 'accessible media snapshot mismatch (WP advertised 235)'
            j=[dict(id=x['id'],slug=x['slug'],date=x['date'],title=html.unescape(x['title']['rendered']),source=x['source_url'],alt=x.get('alt_text',''),mime=x['mime_type']) for x in j]
            for ix in range(0,len(j),80):
                (dest/f'media-{ix//80+1}.json').write_text(json.dumps(j[ix:ix+80],ensure_ascii=False,separators=(',',':'))+'\n')
            (dest/'media.json').unlink(missing_ok=True)
            continue
        (dest/(name+'.json')).write_text(json.dumps(j,ensure_ascii=False,separators=(',',':'))+'\n')
    print(f'{len(records)} published article records')
if __name__=='__main__': main()

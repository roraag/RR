import sys,re,html,json,collections,xml.etree.ElementTree as ET
t=ET.parse(sys.argv[1]).getroot(); rows=[]
for it in t.findall('.//item'):
    ti=it.findtext('title'); d=html.unescape(re.sub(r'<[^>]+>',' | ',it.findtext('description') or ''))
    m=re.match(r'(.+?) (\S+/\d{4}) - (.+?) \| (.+)$',ti)
    tipo,num,inc,ue=(m.groups() if m else (ti,'','',''))
    obj=d.split('Recepción de ofertas hasta')[0].strip(' |')
    ap=re.search(r'Recepción de ofertas hasta: (\d\d/\d\d/\d{4} \d\d:\d\d)',d)
    rows.append(dict(id=it.findtext('link').rsplit('/',1)[1],tipo=tipo.strip(),num=num,inciso=inc.strip(),ue=ue.strip(),obj=obj,apertura=ap.group(1) if ap else '',link=it.findtext('link')))
json.dump(rows,open(sys.argv[2],'w'),ensure_ascii=False)
print(collections.Counter(r['tipo'] for r in rows).most_common())
print(collections.Counter(r['inciso'] for r in rows).most_common(15))

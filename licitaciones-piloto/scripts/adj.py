import sys, re, html, time, json, urllib.request, xml.etree.ElementTree as ET
BASE="https://www.comprasestatales.gub.uy"
def get(u):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent":"Mozilla/5.0 (radar-licitaciones)"}), timeout=60) as r:
                return r.read().decode("utf-8","ignore")
        except Exception as e:
            time.sleep(2*(i+1)); err=e
    raise err
def txt(s):
    s=re.sub(r'<script.*?</script>|<style.*?</style>','',s,flags=re.S)
    s=html.unescape(re.sub(r'<[^>]+>','\n',s)).replace('\xa0',' '); s=re.sub(r'[ \t]+',' ',s); return re.sub(r'\n\s*\n+','\n',s)
def parse(d):
    t=txt(d); out={}
    m=re.search(r'Consulta de Publicaciones\n(.*?)\n(.*?)\n(.*?)\n',t); 
    if m: out['llamado']=m.group(1).strip(); out['organismo']=m.group(2).strip()
    for k,p in [('resolucion',r'Resolución:\n(.*?)\n'),('fecha',r'Fecha de Compra:\n(.*?)\n'),('monto_total',r'Monto Total de la Compra:\n(.*?)\n')]:
        m=re.search(p,t); out[k]=m.group(1).strip() if m else None
    m=re.search(r'Proveedores participantes\n.*?Nombre Proveedor\n(.*?)Ítems adjudicados',t,re.S)
    out['participantes']=[x.strip() for x in m.group(1).split('\n') if x.strip() and not re.match(r'^(RUT|CI|\d+|Otros|DNI)$',x.strip())] if m else []
    items=[]
    for om in re.finditer(r'Proveedor: ?\n(.*?)\n.*?Cantidad:\n\s*([\d.,]+) (\S+)\nPrecio unitario sin impuestos:\n\s*(U\$S|\$|USD|EUR|UI)?\s*([\d.,]+)',t,re.S):
        pre=t[:om.start()]
        cods=re.findall(r'Cód\. Artículo (\d+)',pre); hdr=re.findall(r'Ítem Nº:? ?\d+ (.+)',pre)
        post=t[om.end():om.end()+600]; car=re.search(r'Características\n(.*?)\n ?\d+ \|',post,re.S)
        items.append(dict(desc=hdr[-1].strip() if hdr else '',cod=cods[-1] if cods else None,prov=om.group(1).strip(),cant=om.group(2),unidad=om.group(3),mon=om.group(4),pu=om.group(5),carac=re.sub(r'\s+',' ',car.group(1)).strip()[:200] if car else ''))
    out['items']=items; return out
codes=sys.argv[2:]; rng="2024-01-01%2000%3A00%3A00_2026-12-20%2023%3A59%3A59"; res={}
for c in codes:
    rss=get(f"{BASE}/consultas/rss/tipo-pub/ADJ/filtro-cat/ART/cod-articulo/{c}/tipo-fecha/ROF/rango-fecha/{rng}")
    links=[it.findtext('link') for it in ET.fromstring(rss.encode()).findall('.//item')]
    print(c,len(links),file=sys.stderr)
    for l in links:
        i=l.rsplit('/',1)[1]
        if i in res: res[i]['codes'].append(c); continue
        try: p=parse(get(f"{BASE}/consultas/detalle/id/{i}"))
        except Exception as e: p={'error':str(e)}
        p['id']=i; p['url']=l; p['codes']=[c]; res[i]=p; time.sleep(0.3)
json.dump(res,open(sys.argv[1],'w'),ensure_ascii=False,indent=1)

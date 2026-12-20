import sys,re,time,json,urllib.request,xml.etree.ElementTree as ET,html
t=ET.parse(sys.argv[1]).getroot(); out={}
def get(u):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0 (radar-licitaciones)"}),timeout=60) as r: return r.read().decode('utf-8','ignore')
        except Exception as e: time.sleep(2*(i+1)); err=e
    return ''
for it in t.findall('.//item'):
    link=it.findtext('link'); i=link.rsplit('/',1)[1]
    s=get(f"https://www.comprasestatales.gub.uy/consultas/detalle/mostrar-llamado/1/id/{i}")
    s2=re.sub(r'<script.*?</script>|<style.*?</style>','',s,flags=re.S); tx=html.unescape(re.sub(r'<[^>]+>','\n',s2)).replace('\xa0',' ')
    items=re.findall(r'Ítem Nº:? ?\d+\s*\n\s*(.+?)\s*\n\s*\(Cód\. Artículo (\d+)\)',tx)
    out[i]=dict(title=it.findtext('title'),desc=it.findtext('description'),link=link,items=items)
    time.sleep(0.25)
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False)
print(len(out), sum(1 for v in out.values() if v['items']))

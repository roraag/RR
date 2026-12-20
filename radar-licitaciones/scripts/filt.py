import sys, re, html, xml.etree.ElementTree as ET
t = ET.parse(sys.argv[1]).getroot()
kw = re.compile(r'c[aá]mara|cctv|videovigil|vigilancia|seguridad electr|cableado|fibra|switch|redes?\b|red de datos|wi-?fi|access point|inal[aá]mbric|rack|nvr|dvr|monitoreo|alarma|control de acceso|ups|datos|conectividad|ip\b', re.I)
items = t.findall('.//item')
print(len(items), 'items')
for it in items:
    ti = it.findtext('title'); d = html.unescape(re.sub('<[^>]+>',' | ', it.findtext('description') or ''))
    if kw.search(ti+' '+d.split('Recepción')[0]):
        print('-', ti, '\n   ', d[:300].replace('\n',' '), '\n   ', it.findtext('link'))

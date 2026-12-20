import json,sys
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
B=json.load(open('cat/clasif.json')); S=json.load(open('cat/stats.json'))
wb=Workbook(); ws=wb.active; ws.title='Resumen por rubro'
h=['Rubro','Llamados abiertos','Cierran en ≤7 días','Cierran en 8–30 días','Cierran en >30 días','Compra Directa','Licitación Abreviada','Concurso de Precios','Licitación Pública','Otros tipos','Organismos que más llaman']
ws.append(h)
for k,v in S.items():
    t=v['tipos']; o=sum(n for x,n in t.items() if x not in('Compra Directa','Licitación Abreviada','Concurso de Precios','Licitación Pública'))
    ws.append([k,v['n'],v['d7'],v['d730'],v['d30'],t.get('Compra Directa',0),t.get('Licitación Abreviada',0),t.get('Concurso de Precios',0),t.get('Licitación Pública',0),o,'; '.join(f"{a} ({n})" for a,n in v['inc'][:3])])
n=ws.max_row
ws.append(['TOTAL']+[f'=SUM({c}2:{c}{n})' for c in 'BCDEFGHIJ']+[''])
ws.append([]); ws.append(['Fuente: RSS de llamados vigentes de comprasestatales.gub.uy, descargado el 20/12/2026 19:23 (hora UY). Conteos reales de llamados; la asignación a rubro es automática por palabras clave (precisión estimada ~80–85% en muestra revisada a mano). Los llamados abiertos no publican monto estimado.'])
ws2=wb.create_sheet('Llamados')
ws2.append(['Rubro','Tipo','Número','Organismo','Unidad ejecutora','Objeto','Artículos (resumen)','Apertura','Días al cierre (desde 20/12 19:23)','Enlace'])
for r in sorted(B,key=lambda r:(r['rubro'],r['dias'])):
    ws2.append([r['rubro'],r['tipo_n'],r['num'],r['inciso'],r['ue'],r['obj'].replace('\n',' ').strip()[:500],r['items'][:300],r['apertura'],round(r['dias'],1),r['link']])
for w in (ws,ws2):
    for c in w[1]: c.font=Font(bold=True,color='FFFFFF'); c.fill=PatternFill('solid',fgColor='1F4E79'); c.alignment=Alignment(wrap_text=True,vertical='top')
    w.freeze_panes='B2'
for col,wd in zip('ABCDEFGHIJK',[46,12,12,12,12,12,12,12,12,12,70]): ws.column_dimensions[col].width=wd
for col,wd in zip('ABCDEFGHIJ',[40,20,12,34,30,70,45,17,12,60]): ws2.column_dimensions[col].width=wd
ws2.auto_filter.ref=ws2.dimensions
for c in ws[n+1]: c.font=Font(bold=True)
wb.save(sys.argv[1])

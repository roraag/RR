import json,openpyxl
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter
R=json.load(open('rows.json'))
wb=openpyxl.Workbook()
H=Font(bold=True,color="FFFFFF"); F=PatternFill("solid",fgColor="1F3A5F")
def sheet(ws,head,rows,widths):
    ws.append(head)
    for c in ws[1]: c.font=H; c.fill=F; c.alignment=Alignment(wrap_text=True,vertical="center")
    for r in rows: ws.append(r)
    for i,w in enumerate(widths,1): ws.column_dimensions[get_column_letter(i)].width=w
    ws.freeze_panes="A2"; ws.auto_filter.ref=ws.dimensions
B="https://www.comprasestatales.gub.uy/consultas/detalle/mostrar-llamado/1/id/"
ll=[
["INCA (ASSE)","Compra Directa 49/2026","3 cámaras de videovigilancia para Farmacia","22/12/2026 10:00","En línea","Coordinar con Farmacia (pliego: obligatoria)","Verde: ir","Llamar a Farmacia el lunes 21 a primera hora; cargar oferta antes de las 10:00 del 22/12",B+"1395196"],
["UTE","Licitación Abreviada Y104309 (104309/2026)","Materiales de cableado estructurado + mano de obra, todo el país. Tope USD 120.000 + IVA","28/12/2026 12:00","En línea","No aplica","Amarillo: ir si tiene certificaciones de fabricante","Confirmar fabricante y técnicos certificados (cobre y fibra); pedir precio al distribuidor",B+"1393488"],
["Intendencia de Montevideo","Licitación Abreviada A198446","Ampliación de videovigilancia de espacios públicos (52 cámaras, integración HikCentral)","04/01/2027 14:15","Papel en Palacio Municipal","No obligatoria","Amarillo: ir si tiene DIGEFE y 3 antecedentes CCTV IP con analíticas","Confirmar DIGEFE y antecedentes; precio Hikvision; consultas hasta 28/12",B+"i506483"],
["Intendencia de Montevideo","Licitación Abreviada A200141","Alarmas con monitoreo 24/7 y respuesta telefónica, 6 espacios públicos, 24 meses","08/01/2027 13:00","Papel en Palacio Municipal","Obligatoria y excluyente (fecha a publicar)","Naranja: solo con central de monitoreo propia o socio","Decidir si tiene central de monitoreo; vigilar fecha de visita",B+"i509123"],
["ANTEL","Licitación Abreviada K109662","Mantenimiento del CCTV de la Torre de las Telecomunicaciones (24 meses)","28/12/2026 11:00","Papel en Edificio Torres García","Obligatoria: 07/12 y 15/12 (ya pasaron)","Rojo: cerrado de hecho","Solo si fue a la visita. Exige técnico certificado GeoVision",B+"1391986"],
["UdelaR","Licitación Abreviada 41/2026","CCTV en Comedores Universitarios 1 y 2 (llave en mano)","21/12/2026 11:00","En línea","Obligatoria: 10/12 y 14/12 (ya pasaron)","Rojo: cerrado","Aprendizaje: la visita cierra la puerta antes que la apertura",B+"1392648"],
]
ws=wb.active; ws.title="Llamados"
sheet(ws,["Organismo","Procedimiento","Objeto","Apertura","Forma de oferta","Visita","Veredicto","Próximo paso","Link","Decisión dueños","Estado","Resultado","Precio ganador"],ll,[20,26,45,16,20,28,30,45,30,16,14,14,14])
names={'14754':'Cámara CCTV','64547':'Mantenimiento cámara de vigilancia','15074':'Instalación sistema de alarma','28014':'Cable UTP cat. 6','72627':'Cable UTP cat. 6A','76138':'Patch cord cat. 6A','65299':'Patch cord cat. 6','27762':'Módulo conector RJ45'}
rows=[[r['fecha'] or '',r['llamado'],r['org'],names[r['cod']],r['carac'],r['q'],r['un'],r['mon'],r['pu'],r['prov'],r['npart'],r['url']] for r in R if r['cod'] in names]
rows.sort(key=lambda x:(x[3], x[0][6:]+x[0][3:5]+x[0][:2]),reverse=False)
ws2=wb.create_sheet("Adjudicaciones 2024-2026")
sheet(ws2,["Fecha compra","Llamado","Organismo","Artículo","Características","Cantidad","Unidad","Moneda","Precio unitario sin impuestos","Proveedor adjudicado","N° oferentes","Link"],rows,[12,28,45,26,35,10,10,8,14,32,10,30])
for row in ws2.iter_rows(min_row=2,min_col=9,max_col=9):
    for c in row: c.number_format='#,##0.00'
wb.save('/home/user/RR/radar-licitaciones/radar-licitaciones-planilla.xlsx'); print(len(rows))

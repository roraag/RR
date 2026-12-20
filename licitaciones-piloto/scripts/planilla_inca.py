"""Planilla de cotización INCA CD 49/2026 con precios en blanco y cálculo de rentabilidad vs comisión."""
import sys
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.worksheet.datavalidation import DataValidation

wb = openpyxl.Workbook()
H = Font(bold=True, color="FFFFFF"); HF = PatternFill("solid", fgColor="1F3A5F")
IN = PatternFill("solid", fgColor="FFF2CC")  # celdas a completar
B = Font(bold=True)

ws = wb.active; ws.title = "Cotización"
ws["A1"] = "INCA (ASSE) · Compra Directa 49/2026 · Planilla de cotización (BORRADOR, precios en blanco)"; ws["A1"].font = Font(bold=True, size=12)
ws["A2"] = "Las celdas amarillas las completan los dueños. Precio en pesos uruguayos, SIN impuestos; IVA 22% aparte (punto 2 del pliego)."
hdr = ["Ítem", "Descripción", "Marca / modelo", "Procedencia", "Cantidad", "Precio unitario sin IVA ($)", "Subtotal sin IVA ($)", "IVA 22% ($)", "Total con IVA ($)"]
ws.append([]); ws.append(hdr)
for c in ws[4]: c.font = H; c.fill = HF; c.alignment = Alignment(wrap_text=True, vertical="center")
ws.append([1, "Cámara de videovigilancia (Anexo I: >1080p hasta 2K, varifocal, 15–30 fps, visión nocturna, IP/LAN, microSD o NVR)", None, None, 3, None, "=E5*F5", "=G5*0.22", "=G5+H5"])
for col in "CDF": ws[f"{col}5"].fill = IN
ws["F7"] = "Total sin IVA"; ws["G7"] = "=G5"; ws["F8"] = "IVA"; ws["G8"] = "=H5"; ws["F9"] = "Total con IVA"; ws["G9"] = "=I5"
for r in (7, 8, 9): ws[f"F{r}"].font = B
ws["A11"] = "Condiciones"; ws["A11"].font = B
for i, (k, v) in enumerate([("Plazo de entrega (días hábiles desde la orden de compra)", None), ("Garantía (meses)", None), ("Mantenimiento de oferta (días calendario)", None), ("Opcional instalación + NVR (sí/no)", None)], start=12):
    ws[f"A{i}"] = k; ws[f"E{i}"].fill = IN
widths = [6, 55, 22, 14, 10, 18, 18, 14, 16]
for i, w in enumerate(widths): ws.column_dimensions[chr(65 + i)].width = w
for r in range(5, 10):
    for col in "FGHI": ws[f"{col}{r}"].number_format = '#,##0.00'

# Hoja de rentabilidad vs comisión
r = wb.create_sheet("Rentabilidad vs comisión")
r["A1"] = "Rentabilidad del cliente vs comisión del 10% (a completar por los dueños; no hay datos inventados)"; r["A1"].font = Font(bold=True, size=12)
rows = [
    ("Precio adjudicado sin IVA ($)", "='Cotización'!G5", "Sale de la hoja Cotización"),
    ("Costo de los equipos ($)", None, "Costo de compra al mayorista, puesto en Montevideo"),
    ("Costo de entrega / visita / instalación ($)", None, "Horas técnicas, traslado"),
    ("Costo financiero ($)", None, "Cobro a ~90 días del cierre del mes de la factura"),
    ("Margen bruto del cliente antes de la comisión ($)", "=B3-B4-B5-B6", ""),
    ("Margen bruto antes de la comisión (%)", "=IF(B3=0,\"\",B7/B3)", ""),
    ("Comisión Company of One: 10% sobre lo adjudicado sin IVA ($)", "=B3*0.10", "Base a confirmar: ¿adjudicado o cobrado? ¿con o sin IVA?"),
    ("Margen neto del cliente después de la comisión ($)", "=B7-B9", ""),
    ("Margen neto del cliente después de la comisión (%)", "=IF(B3=0,\"\",B10/B3)", "Si el margen bruto es menor al 10%, la comisión se come toda la ganancia"),
]
r.append(["Concepto", "Monto", "Nota"])
for c in r[2]: c.font = H; c.fill = HF
for k, f, n in rows: r.append([k, f, n])
for row in (4, 5, 6): r[f"B{row}"].fill = IN
for row in range(3, 12): r[f"B{row}"].number_format = '#,##0.00'
r["B8"].number_format = '0.0%'; r["B11"].number_format = '0.0%'
r.column_dimensions["A"].width = 58; r.column_dimensions["B"].width = 18; r.column_dimensions["C"].width = 70
wb.save(sys.argv[1])
print("ok")

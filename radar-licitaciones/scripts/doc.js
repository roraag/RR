const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType,
  HeadingLevel, AlignmentType, LevelFormat, ExternalHyperlink, BorderStyle, PageBreak, Footer, PageNumber } = require('docx');

const W = 9026; // ancho útil A4 con márgenes de 1"
const FONT = 'Arial';
const C = { verde: 'E2F0D9', amarillo: 'FFF2CC', naranja: 'FCE4D6', rojo: 'F4CCCC', head: '1F3A5F', gris: 'F2F2F2' };

// ---- helpers ----
function runs(parts, base = {}) {
  if (typeof parts === 'string') parts = [parts];
  return parts.map(p => typeof p === 'string' ? new TextRun({ text: p, ...base }) : new TextRun({ ...base, ...p, text: p.t }));
}
const P = (parts, o = {}) => new Paragraph({ children: runs(parts, o.run || {}), spacing: { after: 120, ...(o.spacing || {}) }, alignment: o.align, keepNext: o.keepNext });
const B = (parts, level = 0) => new Paragraph({ children: runs(parts), numbering: { reference: 'bul', level }, spacing: { after: 60 } });
const H1 = t => new Paragraph({ text: t, heading: HeadingLevel.HEADING_1 });
const H2 = t => new Paragraph({ text: t, heading: HeadingLevel.HEADING_2 });
const H3 = t => new Paragraph({ text: t, heading: HeadingLevel.HEADING_3 });
const link = (text, url) => new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: 'Link: ' }), new ExternalHyperlink({ link: url, children: [new TextRun({ text, style: 'Hyperlink' })] })] });
const border = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' };
const borders = { top: border, bottom: border, left: border, right: border };
function cell(parts, width, o = {}) {
  const paras = (Array.isArray(parts) && parts.length && Array.isArray(parts[0])) ? parts : [parts];
  return new TableCell({
    width: { size: width, type: WidthType.DXA }, borders,
    shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: 'auto' } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: paras.map(p => new Paragraph({ children: runs(p, o.run || {}), spacing: { after: 40 } })),
  });
}
function table(widths, header, rows, fills = []) {
  const trs = [];
  if (header) trs.push(new TableRow({ tableHeader: true, children: header.map((h, i) => cell(h, widths[i], { fill: C.head, run: { bold: true, color: 'FFFFFF' } })) }));
  rows.forEach((r, ri) => trs.push(new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i], { fill: (fills[ri] && (i === r.length - 1 || fills.allCols)) ? fills[ri] : undefined })) })));
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: widths, rows: trs });
}
const kv = rows => table([2500, W - 2500], null, rows.map(([k, v]) => [[{ t: k, bold: true }], v]));
const gap = () => new Paragraph({ children: [], spacing: { after: 80 } });
const label = t => P([{ t, bold: true, color: C.head }], { spacing: { before: 160, after: 60 }, keepNext: true });
const verdict = (fill, title, body) => new Table({
  width: { size: W, type: WidthType.DXA }, columnWidths: [W],
  rows: [new TableRow({ children: [cell([[{ t: title, bold: true }], body], W, { fill })] })],
});

const L = 'https://www.comprasestatales.gub.uy/consultas/detalle/mostrar-llamado/1/id/';
const children = [];

// ---- Portada / resumen ----
children.push(new Paragraph({ text: 'Radar de licitaciones: muestra', heading: HeadingLevel.TITLE }));
children.push(P([{ t: 'Cámaras, CCTV, redes y cableado · Llamados abiertos en Compras Estatales al 20/12/2026', color: '595959' }]));
children.push(P([{ t: 'Preparado por Company of One', italics: true, color: '595959' }], { spacing: { after: 240 } }));

children.push(H1('En una página'));
children.push(P(['Revisamos los ', { t: '597 llamados vigentes', bold: true }, ' en Compras Estatales al 20/12/2026 y encontramos ', { t: '6 del rubro', bold: true }, '. Para cada uno leímos el pliego completo, las aclaraciones y las circulares, y lo cruzamos con ', { t: '617 adjudicaciones de 2024 a 2026', bold: true }, ' de artículos similares para tener precios de referencia.']));

children.push(table([400, 2500, 2726, 1300, 2100],
  ['#', 'Llamado', 'Qué piden', 'Apertura', 'Veredicto'],
  [
    ['1', 'INCA (ASSE) · Compra Directa 49/2026', '3 cámaras IP para Farmacia', '22/12 10:00', [[{ t: 'Ir. ', bold: true }, 'Quick win en 48 horas; requiere visita el lunes 21']]],
    ['2', 'UTE · Licitación Abreviada Y104309', 'Cableado estructurado + mano de obra, todo el país. Tope USD 120.000 + IVA', '28/12 12:00', [[{ t: 'Ir si ', bold: true }, 'tiene técnicos con certificación de fabricante (cobre y fibra)']]],
    ['3', 'Intendencia de Montevideo · LA A198446', 'Ampliación de videovigilancia en espacios públicos: 52 cámaras, ecosistema Hikvision', '04/01 14:15', [[{ t: 'Ir si ', bold: true }, 'tiene habilitación DIGEFE y 3 antecedentes de CCTV IP con analíticas']]],
    ['4', 'Intendencia de Montevideo · LA A200141', 'Alarmas con monitoreo 24/7, 6 espacios públicos, 24 meses', '08/01 13:00', [[{ t: 'Solo si ', bold: true }, 'tiene central de monitoreo propia o un socio']]],
    ['5', 'ANTEL · LA K109662', 'Mantenimiento del CCTV de la Torre de las Telecomunicaciones', '28/12 11:00', [[{ t: 'Cerrado de hecho. ', bold: true }, 'La visita obligatoria fue el 7 y el 15/12']]],
    ['6', 'UdelaR · LA 41/2026', 'CCTV en Comedores Universitarios 1 y 2', '21/12 11:00', [[{ t: 'Cerrado. ', bold: true }, 'La visita obligatoria fue el 10/12']]],
  ], [C.verde, C.amarillo, C.amarillo, C.naranja, C.rojo, C.rojo]));
children.push(gap());
children.push(P([{ t: 'Lo que dice la muestra:', bold: true }]));
children.push(B([{ t: 'Dos de seis llamados se perdieron antes de abrir', bold: true }, ', porque la visita obligatoria ya había pasado. Esa es la plata que hoy se escapa por no tener a alguien mirando todos los días.']));
children.push(B([{ t: 'En lo chico casi no hay competencia: ', bold: true }, 'el 70% de las compras de cámaras, mantenimiento de CCTV y alarmas de 2024 a 2026 tuvo un solo oferente, y el 85% fueron compras directas. Presentarse bien y a tiempo ya es medio camino.']));
children.push(B([{ t: 'ASSE es el principal comprador: ', bold: true }, '64 de las 170 compras de cámaras y mantenimiento relevadas. El llamado del INCA es la puerta de entrada.']));
children.push(B([{ t: 'Los requisitos que más filtran ', bold: true }, '(y que conviene tener listos en un legajo base) son: habilitación DIGEFE, antecedentes con actas de recepción, técnicos con certificación de fabricante y la firma habilitada en RUPE.']));

// ---- Fichas ----
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(H1('Fichas de los llamados'));

// 1 INCA
children.push(H2('1. INCA (ASSE) · Compra Directa 49/2026 · Cámaras de videovigilancia'));
children.push(kv([
  ['Organismo', 'ASSE · Instituto Nacional del Cáncer'],
  ['Objeto', 'Suministro de hasta 3 cámaras de videovigilancia para la Farmacia'],
  ['Apertura', [[{ t: 'Martes 22/12/2026, 10:00 · ', bold: true }, 'oferta solo en línea en Compras Estatales']]],
  ['Visita', 'El pliego dice «Visita obligatoria: consultar con Farmacia, tel. 2487 5098 int. 220». El aviso del llamado dice «se podrá coordinar visita».'],
  ['Contacto', 'compras.inca@asse.com.uy · 2487 1202'],
  ['Pago', 'Por SIIF, a unos 90 días del cierre del mes de la factura'],
]));
children.push(label('Qué piden'));
children.push(B('Resolución mayor a 1080p y hasta 2K (2560×1440); lente varifocal; entre 15 y 30 fps; visión nocturna.'));
children.push(B('Cámaras IP o CCTV cerrado que funcione en red local sin depender de internet.'));
children.push(B('Grabación local en microSD o en NVR/DVR con disco, más opción de nube.'));
children.push(B('Cotizar precio unitario y total en pesos, sin impuestos (impuestos por separado), con procedencia; precio fijo durante el contrato; indicar el plazo de mantenimiento de la oferta.'));
children.push(label('Cómo se gana'));
children.push(P('Se adjudica a la oferta que cumpla los requisitos mínimos; en la práctica gana el menor precio entre las que cumplen. El INCA puede ajustar las cantidades, y deja sin efecto la compra si una licitación centralizada de ASSE consigue mejor precio.'));
children.push(label('Precio de referencia (adjudicaciones anteriores)'));
children.push(table([1300, 3426, 1200, 1500, 1600], ['Fecha', 'Compra', 'Cant.', 'Precio unit. s/imp.', 'Ganador'], [
  ['20/08/2026', 'ASSE · Hospital · CD 13056/2026 (cámara IP)', '3', '$ 24.872', 'Teleimpresores (único oferente)'],
  ['09/04/2026', 'ASSE · Hospital · CD 5494/2026 (bullet)', '8', '$ 13.336', 'Teleimpresores'],
  ['23/11/2026', 'MIEM · CD 595/2026 (exterior)', '6', '$ 6.875', 'Eboril (único oferente)'],
  ['17/07/2026', 'Ministerio del Interior · CD 93/2026 (IP)', '60', '$ 2.604', 'SSI Ltda. (9 oferentes)'],
]));
children.push(P([{ t: 'Cámaras IP en pesos, 2024–2026 (64 adjudicaciones): ', bold: true }, 'mediana $ 8.100; la mitad central entre $ 2.141 y $ 25.348. La dispersión es enorme según el modelo y la competencia: en las compras con un solo oferente los precios fueron mucho más altos. Monto total estimado de esta compra: entre $ 20.000 y $ 75.000 más IVA.'], { spacing: { before: 120 } }));
children.push(label('Alertas'));
children.push(B('No queda claro si incluye instalación: el pliego habla de «suministro». Conviene cotizar la cámara y ofrecer instalación y NVR como opcional en Observaciones.'));
children.push(B('Hay que confirmar el lunes temprano si la visita es excluyente (los textos se contradicen). Si se puede, ir igual.'));
children.push(verdict(C.verde, 'Veredicto: ir', 'Es chica, pero es el quick win ideal: se resuelve en 48 horas, la oferta es en línea y abre la puerta de ASSE, el mayor comprador del rubro. Próximos pasos: lunes 21, llamar a Farmacia y hacer la visita; elegir un modelo IP varifocal 2K con microSD; yo armo y cargo la oferta; los dueños aprueban el precio antes del martes a las 10:00.'));
children.push(link('Ver llamado en Compras Estatales', L + '1395196'));

// 2 UTE
children.push(gap());
children.push(H2('2. UTE · Licitación Abreviada Y104309 · Cableado estructurado y mano de obra'));
children.push(kv([
  ['Organismo', 'UTE · Gerencia de Sector Compras (unidad solicitante: Soporte de Sistemas)'],
  ['Objeto', 'Materiales de cableado estructurado y su instalación en oficinas de UTE de todo el país, en modalidad de compra concertada'],
  ['Monto a adjudicar', [[{ t: 'USD 120.000 + IVA', bold: true }, ': materiales USD 95.000 y mano de obra USD 25.000. Un solo adjudicatario por el total.']]],
  ['Apertura', [[{ t: 'Lunes 28/12/2026, 12:00 · ', bold: true }, 'oferta en línea']]],
  ['Consultas y prórrogas', 'Vencidas (18/12). Hay dos circulares del 17/12: admite consorcios y cambia la lista de anexos.'],
  ['Visita', 'No aplica'],
  ['Plazo', '12 meses o hasta agotar el monto; si queda saldo, se renueva automáticamente'],
]));
children.push(label('Qué piden'));
children.push(B('Ítem 1, materiales (33 subítems): 10 bobinas de UTP cat. 6, 90 bobinas de FTP cat. 6A, unas 1.650 patch cords (la mayoría 6A), 1.000 conectores hembra cat. 6, 1.250 jacks 6A, 360 conectores RJ45, 110 patcheras, cajas, marcos, organizadores y herramientas. Todo del mismo fabricante, salvo una pinza.'));
children.push(B('Ítem 2, mano de obra: instalación de cableado de red a pedido, con plazo de 60 días por pedido. Los materiales se entregan en un solo pedido, en 90 días, en el almacén de Caraballo 1129.'));
children.push(label('Requisitos que pueden dejarlo afuera'));
children.push(B('5 años de experiencia en plaza y antecedentes de suministros similares por al menos el 50% de esta compra, con 3 empresas de referencia (Anexo IV).'));
children.push(B([{ t: 'Todo el personal de la nómina con certificado de instalador del fabricante de los materiales. ', bold: true }, 'Como mínimo, 2 técnicos de cableado (5E, 6 y 6A) más 1 certificador, y 2 técnicos de fibra óptica más 1 certificador. Si no se cumple, la oferta se rechaza.']));
children.push(B('Planilla de Datos Técnicos Garantizados (Anexo VIII), catálogos y certificados de normas, con no más de 1 año de antigüedad.'));
children.push(B('Mantenimiento de la oferta por al menos 120 días. Firma del titular o de un representante habilitado en RUPE: no se aceptan firmas insertas.'));
children.push(label('Cómo se gana'));
children.push(P('Se ordenan las ofertas por precio total y se revisa el cumplimiento solo de la primera. Las certificaciones ISO 45001 bonifican el precio un 2%, y las sanciones vigentes en RUPE lo penalizan. Multas: 3% cada 30 días de atraso (tope 15%) y hasta 15% por seguridad e higiene. Garantía técnica de 12 meses.'));
children.push(label('Precio de referencia'));
children.push(table([3226, 1300, 1500, 3000], ['Compra', 'Cant.', 'Precio unit.', 'Ganador'], [
  ['UTE · CP 703248/2025 · patch cord cat. 6, 2 m', '1.700', 'USD 2,99', 'Tecnolyn (4 oferentes)'],
  ['ANTEL · CP 108909/2025 · patch cord cat. 6 y jack RJ45', '300 / 500', 'USD 4,20', 'Securitas Sistemas'],
  ['Cable UTP cat. 6, bobina, en pesos (149 adjudicaciones)', '—', 'mediana $ 4.730', 'Tecnolyn, Fierro Vignoli, Telemática'],
  ['Patch cord cat. 6A, en pesos (18 adjudicaciones)', '—', 'mediana $ 265', 'Tecnolyn, Lidefox'],
]));
children.push(P('En patch cords y jacks gana casi siempre Tecnolyn (90 de 213 adjudicaciones de patch cord cat. 6). Para competir hay que tener precio de distribuidor del fabricante.', { spacing: { before: 120 } }));
children.push(verdict(C.amarillo, 'Veredicto: es el premio grande; ir si se cumplen las certificaciones', 'Si tiene técnicos certificados por un fabricante (cobre y fibra) y ese fabricante cubre todo el ítem 1, es una oportunidad de USD 120.000. Si no los tiene, la alternativa es un consorcio con un distribuidor (la Circular 1 lo admite), aunque con apenas 8 días, feriados incluidos, el plazo es muy justo. Próximo paso: confirmar hoy o mañana el fabricante y las certificaciones, y pedir cotización al distribuidor.'));
children.push(link('Ver llamado en Compras Estatales', L + '1393488'));

// 3 IM VMS
children.push(gap());
children.push(H2('3. Intendencia de Montevideo · LA A198446 · Videovigilancia de espacios públicos'));
children.push(kv([
  ['Objeto', 'Servicio integral «llave en mano» para ampliar y actualizar el Centro de Monitoreo de la IM, con cámaras en monumentos y espacios públicos integradas al HikCentral Professional existente (Hikvision)'],
  ['Apertura', [[{ t: 'Lunes 04/01/2027, 14:15 · ', bold: true }, 'oferta en papel, foliada, en el Palacio Municipal (más pendrive en PDF si supera 30 hojas)']]],
  ['Consultas y prórrogas', 'Hasta el 28/12 a consultapliegos.compras@imm.gub.uy. El pliego se reemitió el 15/12 con prórroga, porque el anterior tenía errores.'],
  ['Visita', 'No obligatoria. Las ubicaciones están en los anexos; la mayoría de las cámaras va sobre columnas de alumbrado.'],
  ['Plazo de ejecución', 'Hasta 80 días laborables desde la adjudicación, más 12 meses de mantenimiento'],
  ['Pago', 'A 30 días de la factura; precios firmes'],
]));
children.push(label('Qué piden (rubrado modificado)'));
children.push(B('13 cámaras PTZ de 4 MP, 13 varifocales motorizadas de 4 MP, 26 cámaras de doble lente (panorámica + PTZ) y 16 parlantes IP.'));
children.push(B('39 gabinetes, 39 switches PoE, 39 UPS, cableado, storage, 52 licencias de cámara y 16 de audio de HikCentral, licencia de mapas (GIS), 3 estaciones de trabajo, 9 monitores, 3 joysticks y 3 micrófonos.'));
children.push(B('Ingeniería de detalle, instalación, integración, pruebas, capacitación a 5 funcionarios y mantenimiento preventivo y correctivo por 12 meses.'));
children.push(label('Requisitos que pueden dejarlo afuera'));
children.push(B([{ t: '3 antecedentes de CCTV con cámaras IP y analíticas de video ', bold: true }, 'de los últimos 5 años, con acta de recepción definitiva o constancia de conformidad.']));
children.push(B([{ t: 'Habilitación de DIGEFE (Ministerio del Interior) ', bold: true }, 'o constancia de renovación en trámite, y al menos 1 año en el rubro de seguridad.']));
children.push(B('Un representante técnico profesional que firme la oferta. Garantía de al menos 2 años, dada por el fabricante, el vendedor oficial o un proveedor autorizado.'));
children.push(label('Cómo se gana (100 puntos)'));
children.push(table([3000, 1200, 4826], ['Factor', 'Puntos', 'Cómo se calcula'], [
  ['Precio', '40', 'Proporcional al menor precio'],
  ['Antecedentes', '25', '6,25 por proyecto de 20 a 50 cámaras (hasta 4) o 12,5 por proyecto de más de 50 (hasta 2)'],
  ['Garantía', '20', 'Proporcional al mayor plazo de garantía ofrecido'],
  ['Plazo de entrega', '15', '15 puntos si es en 45 días laborables o menos; 0 si son entre 71 y 80'],
]));
children.push(P('Preferencias: 8% para bienes nacionales, y para MIPYMES con certificado DINAPYME, solo sobre productos nacionales. En cámaras importadas no pesan.', { spacing: { before: 120 } }));
children.push(label('Precio de referencia'));
children.push(P('La IM publica sus adjudicaciones en su propia cartelera, sin código de artículo en ARCE, así que no hay comparables directos todavía (queda pendiente). Como referencia, las cámaras IP adjudicadas en dólares tienen una mediana de USD 97 por unidad, pero aquí dominan las PTZ y las de doble lente, que son mucho más caras.'));
children.push(verdict(C.amarillo, 'Veredicto: buen candidato si cumple DIGEFE y antecedentes', 'No se gana solo con precio: con 45 días o menos de plazo y la garantía más larga se suman hasta 35 puntos sin bajar el precio. Encaja con quien ya trabaja Hikvision. Hay que poder financiar unos 80 días de obra más 30 de pago. Próximo paso: confirmar DIGEFE y los antecedentes con actas, pedir precios al distribuidor Hikvision y mandar las consultas antes del 28/12.'));
children.push(link('Ver llamado en Compras Estatales', L + 'i506483'));

// 4 IM alarmas
children.push(gap());
children.push(H2('4. Intendencia de Montevideo · LA A200141 · Alarmas con monitoreo'));
children.push(kv([
  ['Objeto', 'Arrendamiento, instalación, monitoreo 24/7, respuesta telefónica y mantenimiento de alarmas de intrusión en 6 puntos: Plaza 10, Plaza Cotravi, Plaza 16 (Punta de Rieles), Reloj de Flores (Parque Rivera), La Carreta (Parque Batlle) y Parque Rodó'],
  ['Apertura', [[{ t: 'Viernes 08/01/2027, 13:00 · ', bold: true }, 'oferta en papel en el Palacio Municipal']]],
  ['Consultas y prórrogas', 'Hasta el 31/12'],
  ['Visita', [[{ t: 'Obligatoria y excluyente. ', bold: true }, 'La fecha la publica la Unidad de Parques y Plazas: hay que vigilarla.']]],
  ['Plazo', '24 meses, con reajuste semestral'],
]));
children.push(label('Requisitos y servicio'));
children.push(B('5 años de experiencia comprobable en instalación, monitoreo y respuesta telefónica (excluyente), y habilitación DIGEFE.'));
children.push(B('Respuesta telefónica en 2 minutos o menos; atención de fallas en 2 horas (emergencias) o 12 horas (eventos estándar); mantenimiento preventivo anual.'));
children.push(B('Garantía de fiel cumplimiento del 5% si se supera el tope del artículo 64 del TOCAF.'));
children.push(label('Cómo se gana (100 puntos)'));
children.push(P('Precio 50 · años de experiencia 25 · propuesta técnica 25 (cantidad de equipamiento 5, equipos con inteligencia artificial 10, tiempo de respuesta 10).'));
children.push(label('Referencia de mercado'));
children.push(P('En instalación de alarmas, el 79% de las compras de 2024 a 2026 tuvo un único oferente. Los que más ganan son Convi, Mercurio Alarmas, Viseport y Securitas.'));
children.push(verdict(C.naranja, 'Veredicto: solo con central de monitoreo', 'El negocio acá es el monitoreo por 24 meses, no la instalación. Si la empresa no tiene central 24/7 propia o un socio que la tenga, conviene descartarlo.'));
children.push(link('Ver llamado en Compras Estatales', L + 'i509123'));

// 5-6 perdidas
children.push(H2('5 y 6. Las dos que se perdieron por la visita'));
children.push(table([2400, 3626, 3000], ['Llamado', 'Qué era', 'Por qué ya no da'], [
  ['ANTEL · LA K109662 · apertura 28/12', 'Mantenimiento del CCTV de la Torre de las Telecomunicaciones por 24 meses. Exige técnico certificado GeoVision y 3 antecedentes de 90 cámaras o más.', 'Las visitas obligatorias fueron el 07/12 y, por pedido de los oferentes, el 15/12. Quien no fue no puede presentarse.'],
  ['UdelaR · LA 41/2026 · apertura 21/12', 'CCTV llave en mano en Comedores 1 y 2. Exige registro FINEOP, arquitecto director de obra e instalador habilitado por UTE.', 'Visita obligatoria el 10/12 (se publicó una segunda visita el 14/12) y la apertura es mañana.'],
], [C.rojo, C.rojo]));
children.push(gap());
children.push(P([{ t: 'Aprendizaje: ', bold: true }, 'en este rubro la visita cierra la puerta una o dos semanas antes de la apertura. El radar tiene que detectar cada llamado el día que se publica, no cuando está por abrir.']));

// ---- Mercado ----
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(H1('Lo que muestran las adjudicaciones 2024–2026'));
children.push(P('Base: 617 compras adjudicadas con artículos de cámaras de CCTV, mantenimiento de cámaras, instalación de alarmas, cable UTP, patch cords y conectores RJ45 (6.714 ítems). El detalle está en la planilla adjunta.'));
children.push(table([4000, 5026], ['Hallazgo', 'Qué significa para la empresa'], [
  [[[{ t: '70% con un solo oferente', bold: true }], ['Cámaras 58% · mantenimiento 74% · alarmas 79%']], 'En compras chicas, presentarse con la documentación en regla muchas veces alcanza para ganar.'],
  [[[{ t: '85% son compras directas', bold: true }]], 'El volumen está en lo chico y rápido: muchas ofertas de bajo monto con plazos de pocos días. Ahí se gana el primer historial.'],
  [[[{ t: 'ASSE es el mayor comprador', bold: true }], ['64 de 170 compras de cámaras y mantenimiento']], 'Sigue UdelaR, el Ministerio del Interior, el MEF y Defensa. Hay que priorizar las unidades de ASSE.'],
  [[[{ t: 'Contratos recurrentes sin competencia', bold: true }]], 'Ejemplo: el Centro Hospitalario Pereira Rossell contrata el mantenimiento de su CCTV con compras directas mensuales: 27 desde 2024, de $ 51.350 por mes, siempre al mismo proveedor y con un único oferente. Es una puerta para golpear.'],
  [[[{ t: 'Quiénes ganan', bold: true }]], 'En cámaras y mantenimiento: Teleimpresores, Electro PC, Eboril y Roli. En cableado: Tecnolyn, Fierro Vignoli y Telemática. Son la competencia a vigilar.'],
]));

// ---- Qué necesitamos ----
children.push(H1('Lo que necesitamos confirmar con ustedes'));
children.push(P('Con estas respuestas armamos el legajo base, para presentarnos a cualquier llamado en 24 horas:'));
[
  [{ t: 'RUPE: ', bold: true }, 'estado ACTIVO, quién figura como representante habilitado para firmar y si tiene firma electrónica.'],
  [{ t: 'DIGEFE: ', bold: true }, 'habilitación del Ministerio del Interior vigente (la piden la IM y muchos llamados de seguridad).'],
  [{ t: 'Antecedentes: ', bold: true }, 'lista de obras de CCTV con cantidad de cámaras, si son IP y con analíticas, el cliente y las actas de recepción o notas de conformidad.'],
  [{ t: 'Técnicos y certificaciones: ', bold: true }, 'de qué fabricante de cableado, si tienen fibra, Hikvision u otras marcas, y certificados de trabajo en altura.'],
  [{ t: 'Marcas y mayoristas: ', bold: true }, 'con quién compran y a qué condiciones, porque el precio de distribuidor define si se gana.'],
  [{ t: 'Monitoreo: ', bold: true }, '¿tienen central 24/7 o un socio?'],
  [{ t: 'Certificados: ', bold: true }, 'MIPYME (DINAPYME), ISO 45001 (da un 2% en UTE), BPS, DGI y BSE al día.'],
  [{ t: 'Capacidad: ', bold: true }, 'monto máximo que pueden financiar (pagos a 30–90 días), garantías del 5% y zonas donde trabajan.'],
  [{ t: 'Visitas: ', bold: true }, 'quién puede ir a las visitas técnicas con poco aviso.'],
].forEach(x => children.push(B(x)));

// ---- Cómo seguimos ----
children.push(H1('Cómo seguimos'));
children.push(B([{ t: 'Todos los días: ', bold: true }, 'reviso Compras Estatales con IA y les mando por WhatsApp de 2 a 3 opciones con su ficha y una recomendación.']));
children.push(B([{ t: 'Ustedes solo deciden ', bold: true }, 'por cuál ir y aprueban el precio.']));
children.push(B([{ t: 'Yo me encargo del resto: ', bold: true }, 'coordino las visitas, armo la documentación y las planillas, cargo la oferta en línea o preparo el sobre, y sigo la apertura y la adjudicación.']));
children.push(B([{ t: 'Meta de los primeros 30 días: ', bold: true }, 'al menos 4 ofertas presentadas, al menos 1 adjudicación y el legajo base completo.']));
children.push(B([{ t: 'Esta semana: ', bold: true }, 'INCA (22/12) y UTE (28/12). Para la semana siguiente: IM videovigilancia (04/01) y, si corresponde, IM alarmas (08/01).']));
children.push(gap());
children.push(P([{ t: 'Fuente: Compras Estatales (ARCE), pliegos, aclaraciones y adjudicaciones públicas consultadas el 20/12/2026. Los precios de referencia son orientativos: cada compra difiere en modelo, cantidad y condiciones.', italics: true, color: '7F7F7F', size: 18 }]));

const doc = new Document({
  styles: {
    default: { document: { run: { font: FONT, size: 21 } } },
    paragraphStyles: [
      { id: 'Title', name: 'Title', basedOn: 'Normal', next: 'Normal', run: { font: FONT, size: 44, bold: true, color: C.head }, paragraph: { spacing: { before: 0, after: 120 }, keepNext: true } },
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 30, bold: true, color: C.head }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 25, bold: true, color: C.head }, paragraph: { spacing: { before: 200, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 22, bold: true }, paragraph: { spacing: { before: 160, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ],
  },
  numbering: { config: [{ reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 260 } } } }, { level: 1, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 260 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1300, bottom: 1300, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Company of One · Radar de licitaciones · ', size: 16, color: '7F7F7F' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '7F7F7F' })] })] }) },
    children,
  }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[2], b); console.log('ok'); });

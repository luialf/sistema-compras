// backend/services/solicitudCompraReporteria.js
const { getPool } = require('../config/dbConfig');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const moment = require('moment-timezone');

/* ---------------- helpers ---------------- */
function parseFecha(d) {
  if (d instanceof Date && !isNaN(d)) return d;
  if (typeof d === 'string') {
    // YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return new Date(d + 'T00:00:00');
    // DD/MM/YYYY
    const m = d.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (m) return new Date(`${m[3]}-${m[2]}-${m[1]}T00:00:00`);
  }
  return new Date(NaN);
}
function fmtFecha(v) {
  if (!v) return '';
  try { return moment(v).format('YYYY-MM-DD HH:mm'); } catch { return String(v); }
}
function buildInClauseNumbers(arr, prefix) {
  const binds = {};
  const names = arr.map((v, i) => {
    const key = `${prefix}${i}`;
    binds[key] = Number(v);
    return `:${key}`;
  });
  return { sql: names.join(','), binds };
}

/* ==============  PDF  ============== */
const reporteSolicitudCompPdf = async (fechaInicial, fechaFinal, solicitante, res) => {
  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();

    const fini = parseFecha(fechaInicial);
    const ffin = parseFecha(fechaFinal);
    const idSolic = Number.isFinite(Number(solicitante)) && Number(solicitante) !== 0
      ? Number(solicitante)
      : null;

    if (isNaN(fini) || isNaN(ffin)) {
      return res.status(400).json({ ok:false, error:'Fechas inválidas. Use YYYY-MM-DD o DD/MM/YYYY.' });
    }

    const sqlCab = `
      SELECT A.ID_SOLC,
             A.NO_SOLC,
             NVL(B.NOMBRE_EMP, '') AS SOLICITANTE,
             NVL(C.NOMBRE_EMP, '') AS JEFE_INMEDIATO,
             NVL(D.NOMBRE_EMP, '') AS AUXILIAR_COMPRA,
             NVL(E.NOMBRE_EMP, '') AS GERENTE_FINANCIERO,
             F.NOMBRE_ESSOL,
             G.NOMBRE_PROV,
             A.FECHA_SOLC
        FROM SOLICITUD_COMPRA A
   LEFT JOIN EMPLEADO B ON A.SOLICITANTE        = B.ID_EMP
   LEFT JOIN EMPLEADO C ON A.JEFE_INMEDIATO     = C.ID_EMP
   LEFT JOIN EMPLEADO D ON A.AUXILIAR_COMPRA    = D.ID_EMP
   LEFT JOIN EMPLEADO E ON A.GERENTE_FINANCIERO = E.ID_EMP
   LEFT JOIN ESTATUS_SOLICITUD F ON A.ID_ESSOL  = F.ID_ESSOL
   LEFT JOIN PROVEEDOR G ON A.ID_PROV           = G.ID_PROV
       WHERE TRUNC(A.FECHA_SOLC) BETWEEN TRUNC(:fini) AND TRUNC(:ffin)
         AND (:idSolic IS NULL OR A.SOLICITANTE = :idSolic)
    ORDER BY A.ID_SOLC
    `;
    const cab = await cn.execute(sqlCab, { fini, ffin, idSolic });

    const rows = cab.rows.map(r => ({
      idSolc: r[0], noSolc: r[1], solicitante: r[2], jefeInmediato: r[3],
      auxiliarCompra: r[4], gerenteFinanciero: r[5], estatus: r[6],
      proveedor: r[7] || '', fecha: fmtFecha(r[8])
    }));

    // ===== PDF =====
    const fechaActual = moment().tz('America/Guatemala').format('YYYY-MM-DD');
    const doc = new PDFDocument({ layout: 'landscape' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="rptSolicitudCompra.pdf"');
    doc.pipe(res);

    const pageWidth = doc.page.width;
    const textPadding = 40;
    const sectionHeight = 20;

    doc.fontSize(23).font('Helvetica-Bold')
       .text('Reporte de Solicitud Compra', textPadding, 40, { align: 'center' });
    doc.fontSize(10).font('Helvetica').text('Solicitudes', 50, 70, { align: 'left' });
    doc.fontSize(9).font('Helvetica').text(`Fecha: ${fechaActual}`, 0, 70, { align: 'right' });

    let startY = 100;
    const colWidth = [80,100,100,110,130,70,70,90];
    const tableWidth = pageWidth - textPadding * 2;

    doc.fontSize(12).font('Helvetica-Bold');
    doc.rect(textPadding, startY, tableWidth, sectionHeight).fill('#1e224d').stroke();
    doc.fillColor('white')
      .text('Solicitud', textPadding, startY + 7, { width: colWidth[0] })
      .text('Solicitante', textPadding + colWidth[0], startY + 7, { width: colWidth[1] })
      .text('Jefe Inmediato', textPadding + colWidth[0]+colWidth[1], startY + 7, { width: colWidth[2] })
      .text('Auxiliar Compra', textPadding + colWidth.slice(0,3).reduce((a,b)=>a+b,0), startY + 7, { width: colWidth[3] })
      .text('Gerente Financiero', textPadding + colWidth.slice(0,4).reduce((a,b)=>a+b,0), startY + 7, { width: colWidth[4] })
      .text('Estatus', textPadding + colWidth.slice(0,5).reduce((a,b)=>a+b,0), startY + 7, { width: colWidth[5] })
      .text('Proveedor', textPadding + colWidth.slice(0,6).reduce((a,b)=>a+b,0), startY + 7, { width: colWidth[6] })
      .text('Fecha', textPadding + colWidth.slice(0,7).reduce((a,b)=>a+b,0), startY + 7, { width: colWidth[7] });

    const cut = (t, n) => (t || '').toString().length > n ? (t || '').toString().slice(0,n) + '…' : (t || '');

    doc.fontSize(9).fillColor('black').font('Helvetica');

    const ids = [];
    for (const x of rows) {
      ids.push(x.idSolc);
      startY += sectionHeight;
      doc.rect(textPadding, startY, tableWidth, sectionHeight).stroke();
      doc.text(cut(x.noSolc,16), textPadding, startY + 7, { width: colWidth[0] });
      doc.text(cut(x.solicitante,20), textPadding + colWidth[0], startY + 7, { width: colWidth[1] });
      doc.text(cut(x.jefeInmediato,20), textPadding + colWidth[0]+colWidth[1], startY + 7, { width: colWidth[2] });
      doc.text(cut(x.auxiliarCompra,20), textPadding + colWidth.slice(0,3).reduce((a,b)=>a+b,0), startY + 7, { width: colWidth[3] });
      doc.text(cut(x.gerenteFinanciero,20), textPadding + colWidth.slice(0,4).reduce((a,b)=>a+b,0), startY + 7, { width: colWidth[4] });
      doc.text(cut(x.estatus,16), textPadding + colWidth.slice(0,5).reduce((a,b)=>a+b,0), startY + 7, { width: colWidth[5] });
      doc.text(cut(x.proveedor,14), textPadding + colWidth.slice(0,6).reduce((a,b)=>a+b,0), startY + 7, { width: colWidth[6] });
      doc.text(cut(x.fecha,16), textPadding + colWidth.slice(0,7).reduce((a,b)=>a+b,0), startY + 7, { width: colWidth[7] });
    }

    if (ids.length) {
      const { sql: inSql, binds: inBinds } = buildInClauseNumbers(ids, 'id');
      const detSql = `
        SELECT B.NO_SOLC, C.NOMBRE_PROD, A.CANTIDAD_COM
          FROM DETALLE_SOLICITUD_COMPRA A
     LEFT JOIN SOLICITUD_COMPRA B ON A.ID_SOLC = B.ID_SOLC
     LEFT JOIN PRODUCTO C         ON A.ID_PROD = C.ID_PROD
         WHERE A.ID_SOLC IN (${inSql})
      ORDER BY A.ID_SOLC
      `;
      const det = await cn.execute(detSql, inBinds);

      startY += sectionHeight + 20;
      doc.fontSize(10).font('Helvetica').text('Detalle de cada Solicitud', 50, startY, { align: 'left' });
      startY += 25;

      const colWidthDet = [200, 400, 180];
      const tableWidthDet = pageWidth - textPadding * 2;
      doc.fontSize(12).font('Helvetica-Bold');
      doc.rect(textPadding, startY, tableWidthDet, sectionHeight).fill('#1e224d').stroke();
      doc.fillColor('white')
        .text('Solicitud', textPadding, startY + 7, { width: colWidthDet[0] })
        .text('Productos Solicitó', textPadding + colWidthDet[0], startY + 7, { width: colWidthDet[1] })
        .text('Cantidad Solicitó', textPadding + colWidthDet[0] + colWidthDet[1], startY + 7, { width: colWidthDet[2] });

      doc.fontSize(9).fillColor('black').font('Helvetica');
      for (const r of det.rows) {
        startY += sectionHeight;
        doc.rect(textPadding, startY, tableWidthDet, sectionHeight).stroke();
        doc.text(cut(r[0],16), textPadding, startY + 7, { width: colWidthDet[0] });
        doc.text(cut(r[1],50), textPadding + colWidthDet[0], startY + 7, { width: colWidthDet[1] });
        doc.text(String(r[2] ?? ''), textPadding + colWidthDet[0] + colWidthDet[1], startY + 7, { width: colWidthDet[2] });
      }
    }

    doc.end();
    return true;
  } catch (err) {
    console.error('[reporteSolicitudCompPdf]', err);
    if (cn) try { await cn.rollback(); } catch {}
    return false;
  } finally {
    if (cn) try { await cn.close(); } catch {}
  }
};

/* ==============  EXCEL  ============== */
const reporteSolicitudCompExcel = async (fechaInicial, fechaFinal, solicitante, res) => {
  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();

    const fini = parseFecha(fechaInicial);
    const ffin = parseFecha(fechaFinal);
    const idSolic = Number.isFinite(Number(solicitante)) && Number(solicitante) !== 0
      ? Number(solicitante)
      : null;

    if (isNaN(fini) || isNaN(ffin)) {
      return res.status(400).json({ ok:false, error:'Fechas inválidas. Use YYYY-MM-DD o DD/MM/YYYY.' });
    }

    const sqlCab = `
      SELECT A.ID_SOLC,
             A.NO_SOLC,
             NVL(B.NOMBRE_EMP, '') AS SOLICITANTE,
             NVL(C.NOMBRE_EMP, '') AS JEFE_INMEDIATO,
             NVL(D.NOMBRE_EMP, '') AS AUXILIAR_COMPRA,
             NVL(E.NOMBRE_EMP, '') AS GERENTE_FINANCIERO,
             F.NOMBRE_ESSOL,
             G.NOMBRE_PROV,
             A.FECHA_SOLC
        FROM SOLICITUD_COMPRA A
   LEFT JOIN EMPLEADO B ON A.SOLICITANTE        = B.ID_EMP
   LEFT JOIN EMPLEADO C ON A.JEFE_INMEDIATO     = C.ID_EMP
   LEFT JOIN EMPLEADO D ON A.AUXILIAR_COMPRA    = D.ID_EMP
   LEFT JOIN EMPLEADO E ON A.GERENTE_FINANCIERO = E.ID_EMP
   LEFT JOIN ESTATUS_SOLICITUD F ON A.ID_ESSOL  = F.ID_ESSOL
   LEFT JOIN PROVEEDOR G ON A.ID_PROV           = G.ID_PROV
       WHERE TRUNC(A.FECHA_SOLC) BETWEEN TRUNC(:fini) AND TRUNC(:ffin)
         AND (:idSolic IS NULL OR A.SOLICITANTE = :idSolic)
    ORDER BY A.ID_SOLC
    `;
    const cab = await cn.execute(sqlCab, { fini, ffin, idSolic });

    const rows = cab.rows.map(item => ({
      idSolc: item[0],
      noSolc: item[1],
      solicitante: item[2],
      jefeInmediato: item[3],
      auxiliarCompra: item[4],
      gerenteFinanciero: item[5],
      estatus: item[6],
      proveedor: item[7],
      fecha: fmtFecha(item[8])
    }));

    const workbook = new ExcelJS.Workbook();
    const ws = workbook.addWorksheet('Reporte de Compra');
    ws.columns = [
      { header: 'Solicitud', key: 'noSolc', width: 20 },
      { header: 'Solicitante', key: 'solicitante', width: 40 },
      { header: 'Jefe Inmediato', key: 'jefeInmediato', width: 40 },
      { header: 'Auxiliar Compras', key: 'auxiliarCompra', width: 40 },
      { header: 'Gerente Financiero', key: 'gerenteFinanciero', width: 40 },
      { header: 'Estatus', key: 'estatus', width: 20 },
      { header: 'Proveedor', key: 'proveedor', width: 30 },
      { header: 'Fecha', key: 'fecha', width: 20 },
    ];
    rows.forEach(r => ws.addRow({
      noSolc: r.noSolc,
      solicitante: r.solicitante,
      jefeInmediato: r.jefeInmediato,
      auxiliarCompra: r.auxiliarCompra,
      gerenteFinanciero: r.gerenteFinanciero,
      estatus: r.estatus,
      proveedor: r.proveedor,
      fecha: r.fecha
    }));

    // Detalle
    const ids = rows.map(r => r.idSolc).filter(Number.isFinite);
    if (ids.length) {
      const { sql: inSql, binds: inBinds } = buildInClauseNumbers(ids, 'id');
      const detSql = `
        SELECT B.NO_SOLC, C.NOMBRE_PROD, A.CANTIDAD_COM
          FROM DETALLE_SOLICITUD_COMPRA A
     LEFT JOIN SOLICITUD_COMPRA B ON A.ID_SOLC = B.ID_SOLC
     LEFT JOIN PRODUCTO C         ON A.ID_PROD = C.ID_PROD
         WHERE A.ID_SOLC IN (${inSql})
      ORDER BY A.ID_SOLC
      `;
      const det = await cn.execute(detSql, inBinds);

      const ws2 = workbook.addWorksheet('Detalle de Compra');
      ws2.columns = [
        { header: 'No. Solicitud', key: 'noSolc', width: 20 },
        { header: 'Producto', key: 'producto', width: 50 },
        { header: 'Cantidad', key: 'cantidad', width: 15 },
      ];
      det.rows.forEach(r => ws2.addRow({ noSolc: r[0], producto: r[1], cantidad: r[2] }));
    }

    const fileName = `rptCompra_${moment().tz('America/Guatemala').format('YYYY-MM-DD')}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    await workbook.xlsx.write(res);
    res.end();

    return true;
  } catch (err) {
    console.error('[reporteSolicitudCompExcel]', err);
    if (cn) try { await cn.rollback(); } catch {}
    return false;
  } finally {
    if (cn) try { await cn.close(); } catch {}
  }
};

const consultSelect = async () => {
  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();
    const r = await cn.execute(`
      SELECT DISTINCT B.ID_EMP, B.NOMBRE_EMP
        FROM SOLICITUD_COMPRA A
   LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
    ORDER BY B.ID_EMP
    `);
    return r.rows.length ? r.rows : null;
  } catch (e) {
    console.error('[consultSelect]', e);
    return null;
  } finally {
    if (cn) try { await cn.close(); } catch {}
  }
};

module.exports = { reporteSolicitudCompPdf, reporteSolicitudCompExcel, consultSelect };

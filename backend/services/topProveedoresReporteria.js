const { getPool } = require('../config/dbConfig');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const moment = require('moment-timezone');

const reporteTopProveedoresPdf = async (fechaInicial, fechaFinal, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    const datosTopProveedores = await connection.execute(
      `SELECT A.NOMBRE_PROV,
              COUNT(B.ID_PROV) TOTAL,
              SUM(D.TOTAL_ODCOM) TOTAL_COMPRA
        FROM PROVEEDOR A
            LEFT JOIN SOLICITUD_COMPRA B ON A.ID_PROV = B.ID_PROV
            LEFT JOIN COTIZACION C ON B.ID_SOLC = C.ID_SOLC AND C.ID_ESCO = 2
            LEFT JOIN ORDEN_COMPRA D ON C.ID_COT = D.ID_COT
        WHERE B.FECHA_SOLC BETWEEN '${fechaInicial}' AND '${fechaFinal}'
            AND B.ID_PROV IS NOT NULL
        GROUP BY A.NOMBRE_PROV
        ORDER BY SUM(D.TOTAL_ODCOM) DESC
        FETCH FIRST 5 ROWS ONLY`
    );

    const topProveedoresData = datosTopProveedores.rows.map(item => ({
      proveedor: item[0],
      total: item[1],
      compra: item[2]
    }));

    const doc = new PDFDocument();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="rptTopProveedores.pdf"');

    doc.pipe(res);

    const pageWidth = doc.page.width;
    const textPadding = 40;
    const sectionHeight = 20;

    doc.fontSize(20).font('Helvetica-Bold').text(`Top 5 Proveedores de ${fechaInicial} al ${fechaFinal}`, textPadding, 40, {
      align: 'center'
    });
    doc.fontSize(9).font('Helvetica').text(`Fecha: ${fechaActual}`, 0, 70, {
      align: 'right'
    });

    let startY = 100;

    const colWidth = [200, 150, 150];
    const tableWidth = pageWidth - textPadding * 2;

    doc.fontSize(12).font('Helvetica-Bold');
    doc.rect(textPadding, startY, tableWidth, sectionHeight).fill('#1e224d').stroke();
    doc.fillColor('white').text('Proveedor', textPadding, startY + 7, { width: colWidth[0] });
    doc.text('Total Solicitudes', textPadding + colWidth[0], startY + 7, { width: colWidth[1] });
    doc.text('Total en Compras', textPadding + colWidth[0] + colWidth[1], startY + 7, { width: colWidth[2] });

    doc.fontSize(9).fillColor('black').font('Helvetica');
    for (const topProveedores of topProveedoresData) {
      startY += sectionHeight;
      doc.rect(textPadding, startY, tableWidth, sectionHeight).stroke();

      const maxLength = {
        proveedor: 30,
        total: 20,
        compra: 20
      };

      const cutText = (text, length) => {
        return text.length > length ? text.substring(0, length) + '...' : text;
      };

      doc.text(cutText(topProveedores.proveedor, maxLength.proveedor), textPadding, startY + 7, { width: colWidth[0] });
      doc.text(cutText(topProveedores.total, maxLength.total), textPadding + colWidth[0], startY + 7, { width: colWidth[1] });
      doc.text(cutText(topProveedores.compra, maxLength.compra), textPadding + colWidth[0] + colWidth[1], startY + 7, { width: colWidth[2] });
      
    }

    doc.end();

    return true;
  } catch (err) {
    console.error(err);
    if (connection) {
      await connection.rollback();
    }
    return false;
  } finally {
    if (connection) {
      await connection.close();
    }
  }
};

const reporteTopProveedoresExcel = async (fechaInicial, fechaFinal, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    const datosTopProveedores = await connection.execute(
      `SELECT A.NOMBRE_PROV,
              COUNT(B.ID_PROV) TOTAL,
              SUM(D.TOTAL_ODCOM) TOTAL_COMPRA
        FROM PROVEEDOR A
            LEFT JOIN SOLICITUD_COMPRA B ON A.ID_PROV = B.ID_PROV
            LEFT JOIN COTIZACION C ON B.ID_SOLC = C.ID_SOLC AND C.ID_ESCO = 2
            LEFT JOIN ORDEN_COMPRA D ON C.ID_COT = D.ID_COT
        WHERE B.FECHA_SOLC BETWEEN '${fechaInicial}' AND '${fechaFinal}'
            AND B.ID_PROV IS NOT NULL
        GROUP BY A.NOMBRE_PROV
        ORDER BY SUM(D.TOTAL_ODCOM) DESC
        FETCH FIRST 5 ROWS ONLY`
    );

    const topProveedoresData = datosTopProveedores.rows.map(item => ({
      proveedor: item[0],
      total: item[1],
      compra: item[2]
    }));

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Rpt Top 5 Proveedores');

    worksheet.columns = [
      { header: 'Proveedor', key: 'proveedor', width: 20 },
      { header: 'Total Solicitudes', key: 'total', width: 50 },
      { header: 'Total en Compras', key: 'compra', width: 50 }
    ];

    topProveedoresData.forEach(data => worksheet.addRow(data));

    worksheet.addTable({
      name: 'Top5ProveedoresReporte',
      ref: 'A1',
      headerRow: true,
      columns: worksheet.columns.map(col => ({ name: col.header })),
      rows: topProveedoresData.map(data => Object.values(data)),
      style: {
        theme: 'TableStyleMedium2',
        showRowStripes: true,
      },
    });

    const fileName = `rptTop5Proveedores_${fechaActual}.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

    await workbook.xlsx.write(res);
    res.end();

    return true;
  } catch (err) {
    console.error(err);
    if (connection) {
      await connection.rollback();
    }
    return false;
  } finally {
    if (connection) {
      await connection.close();
    }
  }
};

module.exports = { reporteTopProveedoresPdf, reporteTopProveedoresExcel };
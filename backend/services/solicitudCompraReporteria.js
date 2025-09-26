const { getPool } = require('../config/dbConfig');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const moment = require('moment-timezone');

const reporteSolicitudCompPdf = async (fechaInicial, fechaFinal, solicitante, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    let querySolicitante;
    if( solicitante != "0" ){
      querySolicitante = `AND A.SOLICITANTE = '${solicitante}'`;
    }else{
      querySolicitante = `--`;
    }

    const datosSolicitudCompra = await connection.execute(
      `SELECT A.ID_SOLC,
              A.NO_SOLC,
              NVL(B.NOMBRE_EMP, '') SOLICITANTE,
              NVL(C.NOMBRE_EMP, '') JEFE_INMEDIATO,
              NVL(D.NOMBRE_EMP, '') AUXILIAR_COMPRA,
              NVL(E.NOMBRE_EMP, '') GERENTE_FINANCIERO,
              F.NOMBRE_ESSOL,
              G.NOMBRE_PROV,
              A.FECHA_SOLC
        FROM SOLICITUD_COMPRA A
            LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
            LEFT JOIN EMPLEADO C ON A.JEFE_INMEDIATO = C.ID_EMP
            LEFT JOIN EMPLEADO D ON A.AUXILIAR_COMPRA = D.ID_EMP
            LEFT JOIN EMPLEADO E ON A.GERENTE_FINANCIERO = E.ID_EMP
            LEFT JOIN ESTATUS_SOLICITUD F ON A.ID_ESSOL = F.ID_ESSOL
            LEFT JOIN PROVEEDOR G ON A.ID_PROV = G.ID_PROV
        WHERE FECHA_SOLC BETWEEN '${fechaInicial}' AND '${fechaFinal}'
        ${querySolicitante}
        ORDER BY A.ID_SOLC`
    );

    const solicitudCompraData = datosSolicitudCompra.rows.map(item => ({
      idSolc: item[0],
      noSolc: item[1],
      solicitante: item[2],
      jefeInmediato: item[3],
      auxiliarCompra: item[4],
      gerenteFinanciero: item[5],
      estatus: item[6],
      proveedor: item[7],
      fecha: item[8]
    }));

    const doc = new PDFDocument({ layout: 'landscape' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="rptSolicitudCompra.pdf"');

    doc.pipe(res);

    const pageWidth = doc.page.width;
    const textPadding = 40;
    const sectionHeight = 20;

    doc.fontSize(23).font('Helvetica-Bold').text('Reporte de Solicitud Compra', textPadding, 40, {
      align: 'center'
    });
    doc.fontSize(10).font('Helvetica').text(`Solicitudes`, 50, 70, {
      align: 'left'
    });
    doc.fontSize(9).font('Helvetica').text(`Fecha: ${fechaActual}`, 0, 70, {
      align: 'right'
    });

    let startY = 100;

    const colWidth = [80, 100, 100, 110, 130, 70, 70, 50];
    const tableWidth = pageWidth - textPadding * 2;

    doc.fontSize(12).font('Helvetica-Bold');
    doc.rect(textPadding, startY, tableWidth, sectionHeight).fill('#1e224d').stroke();
    doc.fillColor('white').text('Solicitud', textPadding, startY + 7, { width: colWidth[0] });
    doc.text('Solicitante', textPadding + colWidth[0], startY + 7, { width: colWidth[1] });
    doc.text('Jefe Inmediato', textPadding + colWidth[0] + colWidth[1], startY + 7, { width: colWidth[2] });
    doc.text('Auxiliar Compra', textPadding + colWidth[0] + colWidth[1] + colWidth[2], startY + 7, { width: colWidth[3] });
    doc.text('Gerente Financiero', textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3], startY + 7, { width: colWidth[4] });
    doc.text('Estatus', textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + colWidth[4], startY + 7, { width: colWidth[5] });
    doc.text('Proveedor', textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + colWidth[4] + colWidth[5], startY + 7, { width: colWidth[6] });
    doc.text('Fecha', textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + colWidth[4] + colWidth[5] + colWidth[6], startY + 7, { width: colWidth[7] });

    const idSolcArray = [];
    doc.fontSize(9).fillColor('black').font('Helvetica');
    for (const solicitudCompra of solicitudCompraData) {
      const idSolc = solicitudCompra.idSolc;
      idSolcArray.push(idSolc);

      startY += sectionHeight;
      doc.rect(textPadding, startY, tableWidth, sectionHeight).stroke();

      const maxLength = {
        noSolc: 16,
        solicitante: 20,
        jefeInmediato: 20,
        auxiliarCompra: 20,
        gerenteFinanciero: 20,
        estatus: 16,
        proveedor: 14,
        fecha: 12
      };

      const cutText = (text, length) => {
        return text.length > length ? text.substring(0, length) + '...' : text;
      };

      doc.text(cutText(solicitudCompra.noSolc, maxLength.noSolc), textPadding, startY + 7, { width: colWidth[0] });
      doc.text(cutText(solicitudCompra.solicitante, maxLength.solicitante), textPadding + colWidth[0], startY + 7, { width: colWidth[1] });
      doc.text(cutText(solicitudCompra.jefeInmediato, maxLength.jefeInmediato), textPadding + colWidth[0] + colWidth[1], startY + 7, { width: colWidth[2] });
      doc.text(cutText(solicitudCompra.auxiliarCompra, maxLength.auxiliarCompra), textPadding + colWidth[0] + colWidth[1] + colWidth[2], startY + 7, { width: colWidth[3] });
      doc.text(cutText(solicitudCompra.gerenteFinanciero, maxLength.gerenteFinanciero), textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3], startY + 7, { width: colWidth[4] });
      doc.text(cutText(solicitudCompra.estatus, maxLength.estatus), textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + colWidth[4], startY + 7, { width: colWidth[5] });
      doc.text(cutText(solicitudCompra.proveedor, maxLength.proveedor), textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + colWidth[4] + colWidth[5], startY + 7, { width: colWidth[6] });
      doc.text(cutText(solicitudCompra.fecha, maxLength.fecha), textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + colWidth[4] + colWidth[5] + colWidth[6], startY + 7, { width: colWidth[7] });
      
    }

    const ids = idSolcArray.join(', ');
    const datosDetalle = await connection.execute(
      `SELECT B.NO_SOLC,
              C.NOMBRE_PROD,
              A.CANTIDAD_COM
        FROM DETALLE_SOLICITUD_COMPRA A
            LEFT JOIN SOLICITUD_COMPRA B ON A.ID_SOLC = B.ID_SOLC
            LEFT JOIN PRODUCTO C ON A.ID_PROD = C.ID_PROD
        WHERE A.ID_SOLC IN (${ids})
          ORDER BY A.ID_SOLC`
    );

    const detalleData = datosDetalle.rows.map(item => ({
      noSolc: item[0],
      producto: item[1],
      cantidad: item[2]
    }));

    startY += sectionHeight + 20;

    doc.fontSize(10).font('Helvetica').text(`Detalle de cada Solicitud`, 50, startY, {
      align: 'left'
    });

    startY += 25;

    const colWidthDet = [200, 400, 180];
    const tableWidthDet = pageWidth - textPadding * 2;

    doc.fontSize(12).font('Helvetica-Bold');
    doc.rect(textPadding, startY, tableWidthDet, sectionHeight).fill('#1e224d').stroke();
    doc.fillColor('white').text('Solicitud', textPadding, startY + 7, { width: colWidthDet[0] });
    doc.text('Productos Solicito', textPadding + colWidthDet[0], startY + 7, { width: colWidthDet[1] });
    doc.text('Cantidad Solicito', textPadding + colWidthDet[0] + colWidthDet[1], startY + 7, { width: colWidthDet[2] });

    doc.fontSize(9).fillColor('black').font('Helvetica');
    for (const detalle of detalleData) {
      startY += sectionHeight;
      doc.rect(textPadding, startY, tableWidthDet, sectionHeight).stroke();

      const maxLength = {
        noSolc: 16,
        producto: 50,
        cantidad: 20
      };

      const cutText = (text, length) => {
        return text.length > length ? text.substring(0, length) + '...' : text;
      };

      doc.text(cutText(detalle.noSolc, maxLength.noSolc), textPadding, startY + 7, { width: colWidthDet[0] });
      doc.text(cutText(detalle.producto, maxLength.producto), textPadding + colWidthDet[0], startY + 7, { width: colWidthDet[1] });
      doc.text(cutText(detalle.cantidad, maxLength.cantidad), textPadding + colWidthDet[0] + colWidthDet[1], startY + 7, { width: colWidthDet[2] });
      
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

const reporteSolicitudCompExcel = async (fechaInicial, fechaFinal, solicitante, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    let querySolicitante;
    if( solicitante != "0" ){
      querySolicitante = `AND A.SOLICITANTE = '${solicitante}'`;
    }else{
      querySolicitante = `--`;
    }

    const datosSolicitudCompra = await connection.execute(
      `SELECT A.ID_SOLC,
              A.NO_SOLC,
              NVL(B.NOMBRE_EMP, '') SOLICITANTE,
              NVL(C.NOMBRE_EMP, '') JEFE_INMEDIATO,
              NVL(D.NOMBRE_EMP, '') AUXILIAR_COMPRA,
              NVL(E.NOMBRE_EMP, '') GERENTE_FINANCIERO,
              F.NOMBRE_ESSOL,
              G.NOMBRE_PROV,
              A.FECHA_SOLC
        FROM SOLICITUD_COMPRA A
            LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
            LEFT JOIN EMPLEADO C ON A.JEFE_INMEDIATO = C.ID_EMP
            LEFT JOIN EMPLEADO D ON A.AUXILIAR_COMPRA = D.ID_EMP
            LEFT JOIN EMPLEADO E ON A.GERENTE_FINANCIERO = E.ID_EMP
            LEFT JOIN ESTATUS_SOLICITUD F ON A.ID_ESSOL = F.ID_ESSOL
            LEFT JOIN PROVEEDOR G ON A.ID_PROV = G.ID_PROV
        WHERE FECHA_SOLC BETWEEN '${fechaInicial}' AND '${fechaFinal}'
        ${querySolicitante}
        ORDER BY A.ID_SOLC`
    );

    const idSolcArray = datosSolicitudCompra.rows.map(item => item[0]);

    const solicitudCompraData = datosSolicitudCompra.rows.map(item => ({
      noSolc: item[1],
      solicitante: item[2],
      jefeInmediato: item[3],
      auxiliarCompra: item[4],
      gerenteFinanciero: item[5],
      estatus: item[6],
      proveedor: item[7],
      fecha: item[8]
    }));

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Reporte de Compra');

    worksheet.columns = [
      { header: 'Solicitud', key: 'noSolc', width: 20 },
      { header: 'Solicitante', key: 'solicitante', width: 50 },
      { header: 'Jefe Inmediato', key: 'jefeInmediato', width: 50 },
      { header: 'Auxiliar Compras', key: 'auxiliarCompra', width: 50 },
      { header: 'Gerente Financiero', key: 'gerenteFinanciero', width: 50 },
      { header: 'Estatus', key: 'estatus', width: 20 },
      { header: 'Proveedor', key: 'proveedor', width: 30 },
      { header: 'Fecha', key: 'fecha', width: 15 }
    ];

    solicitudCompraData.forEach(data => worksheet.addRow(data));

    worksheet.addTable({
      name: 'CompraReporte',
      ref: 'A1',
      headerRow: true,
      columns: worksheet.columns.map(col => ({ name: col.header })),
      rows: solicitudCompraData.map(data => Object.values(data)),
      style: {
        theme: 'TableStyleMedium2',
        showRowStripes: true,
      },
    });

    const ids = idSolcArray.join(', ');
    const datosDetalle = await connection.execute(
      `SELECT B.NO_SOLC,
              C.NOMBRE_PROD,
              A.CANTIDAD_COM
        FROM DETALLE_SOLICITUD_COMPRA A
            LEFT JOIN SOLICITUD_COMPRA B ON A.ID_SOLC = B.ID_SOLC
            LEFT JOIN PRODUCTO C ON A.ID_PROD = C.ID_PROD
        WHERE A.ID_SOLC IN (${ids})
          ORDER BY A.ID_SOLC`
    );

    const detalleData = datosDetalle.rows.map(item => ({
      noSolc: item[0],
      producto: item[1],
      cantidad: item[2]
    }));

    const detalleSheet = workbook.addWorksheet('Detalle de Compra');

    detalleSheet.columns = [
      { header: 'No. Solicitud', key: 'noSolc', width: 20 },
      { header: 'Producto', key: 'producto', width: 50 },
      { header: 'Cantidad', key: 'cantidad', width: 15 }
    ];

    detalleData.forEach(data => detalleSheet.addRow(data));

    detalleSheet.addTable({
      name: 'DetalleCompra',
      ref: 'A1',
      headerRow: true,
      columns: detalleSheet.columns.map(col => ({ name: col.header })),
      rows: detalleData.map(data => Object.values(data)),
      style: {
        theme: 'TableStyleMedium2',
        showRowStripes: true,
      },
    });

    const fileName = `rptCompra_${fechaActual}.xlsx`;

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

const consultSelect = async () => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT DISTINCT B.ID_EMP,
                        B.NOMBRE_EMP
        FROM SOLICITUD_COMPRA A
            LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
        ORDER BY B.ID_EMP`
    );

    if (result.rows.length === 0) {
        return null;
    }
  
    return result.rows;
  } catch (err) {
    console.error(err);
    return null;
  } finally {
    if (connection) {
      await connection.close();
    }
  }
};

module.exports = { reporteSolicitudCompPdf, reporteSolicitudCompExcel, consultSelect };
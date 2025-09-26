const { getPool } = require('../config/dbConfig');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const moment = require('moment-timezone');

const reporteProveedorPdf = async (estatus, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    let queryEstatus;
    if( estatus != "0" ){
      queryEstatus = `WHERE A.ACTIVO_PROV = '${estatus}'`;
    }else{
      queryEstatus = `--`;
    }

    const datosProveedor = await connection.execute(
      `SELECT A.NOMBRE_PROV,
              A.DIRECCION_PROV,
              A.NIT_PROV,
              A.TELEFONO_PROV,
              A.CORREO_PROV,
              A.ACTIVO_PROV
        FROM PROVEEDOR A
          ${queryEstatus}
        ORDER BY A.ID_PROV`
    );

    const proveedorData = datosProveedor.rows.map(item => ({
      proveedor: item[0],
      direccion: item[1],
      nit: item[2],
      telefono: item[3],
      correo: item[4],
      activo: item[5]
    }));

    const doc = new PDFDocument();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="rptProveedor.pdf"');

    doc.pipe(res);

    const pageWidth = doc.page.width;
    const textPadding = 40;
    const sectionHeight = 20;

    doc.fontSize(23).font('Helvetica-Bold').text('Reporte de Proveedores', textPadding, 40, {
      align: 'center'
    });
    doc.fontSize(9).font('Helvetica').text(`Fecha: ${fechaActual}`, 0, 70, {
      align: 'right'
    });

    let startY = 100;

    const colWidth = [70, 200, 60, 60, 100, 50];
    const tableWidth = pageWidth - textPadding * 2;

    doc.fontSize(12).font('Helvetica-Bold');
    doc.rect(textPadding, startY, tableWidth, sectionHeight).fill('#1e224d').stroke();
    doc.fillColor('white').text('Proveedor', textPadding, startY + 5, { width: colWidth[0] });
    doc.text('Direccion', textPadding + colWidth[0], startY + 5, { width: colWidth[1] });
    doc.text('NIT', textPadding + colWidth[0] + colWidth[1], startY + 5, { width: colWidth[2] });
    doc.text('Telefono', textPadding + colWidth[0] + colWidth[1] + colWidth[2], startY + 5, { width: colWidth[3] });
    doc.text('Correo', textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3], startY + 5, { width: colWidth[4] });
    doc.text('Activo', textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + colWidth[4], startY + 5, { width: colWidth[5] });

    doc.fontSize(9).fillColor('black').font('Helvetica');
    for (const proveedor of proveedorData) {
      startY += sectionHeight;
      doc.rect(textPadding, startY, tableWidth, sectionHeight).stroke();

      const maxLength = {
        proveedor: 15,
        direccion: 100,
        nit: 12,
        telefono: 8,
        correo: 20,
        activo: 2
      };

      const cutText = (text, length) => {
        return text.length > length ? text.substring(0, length) + '...' : text;
      };

      doc.text(cutText(proveedor.proveedor, maxLength.proveedor), textPadding, startY + 5, { width: colWidth[0] });
      doc.text(cutText(proveedor.direccion, maxLength.direccion), textPadding + colWidth[0], startY + 5, { width: colWidth[1] });
      doc.text(cutText(proveedor.nit, maxLength.nit), textPadding + colWidth[0] + colWidth[1], startY + 5, { width: colWidth[2] });
      doc.text(cutText(proveedor.telefono, maxLength.telefono), textPadding + colWidth[0] + colWidth[1] + colWidth[2], startY + 5, { width: colWidth[3] });
      doc.text(cutText(proveedor.correo, maxLength.correo), textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3], startY + 5, { width: colWidth[4] });
      doc.text(cutText(proveedor.activo, maxLength.activo), textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + colWidth[4], startY + 5, { width: colWidth[5] });
      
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

const reporteProveedorExcel = async (estatus, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    let queryEstatus;
    if( estatus != "0" ){
      queryEstatus = `WHERE A.ACTIVO_PROV = '${estatus}'`;
    }else{
      queryEstatus = `--`;
    }

    const datosProveedor = await connection.execute(
      `SELECT A.NOMBRE_PROV,
              A.DIRECCION_PROV,
              A.NIT_PROV,
              A.TELEFONO_PROV,
              A.CORREO_PROV,
              A.ACTIVO_PROV
        FROM PROVEEDOR A
          ${queryEstatus}
        ORDER BY A.ID_PROV`
    );

    const proveedorData = datosProveedor.rows.map(item => ({
      proveedor: item[0],
      direccion: item[1],
      nit: item[2],
      telefono: item[3],
      correo: item[4],
      activo: item[5]
    }));

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Reporte de Proveedores');

    worksheet.columns = [
      { header: 'Proveedor', key: 'proveedor', width: 20 },
      { header: 'Direccion', key: 'direccion', width: 40 },
      { header: 'Nit', key: 'nit', width: 8 },
      { header: 'Telefono', key: 'telefono', width: 8 },
      { header: 'Correo', key: 'correo', width: 20 },
      { header: 'Activo', key: 'activo', width: 4 }
    ];

    proveedorData.forEach(data => worksheet.addRow(data));

    worksheet.addTable({
      name: 'ProveedorReporte',
      ref: 'A1',
      headerRow: true,
      columns: worksheet.columns.map(col => ({ name: col.header })),
      rows: proveedorData.map(data => Object.values(data)),
      style: {
        theme: 'TableStyleMedium2',
        showRowStripes: true,
      },
    });

    const fileName = `rptProveedor_${fechaActual}.xlsx`;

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

module.exports = { reporteProveedorPdf, reporteProveedorExcel };
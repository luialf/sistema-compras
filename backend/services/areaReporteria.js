const { getPool } = require('../config/dbConfig');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const moment = require('moment-timezone');

const reporteAreaPdf = async (area, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    let queryArea;
    if( area != "0" ){
      queryArea = `WHERE A.ID_ARE = '${area}'`;
    }else{
      queryArea = `--`;
    }

    const datosArea = await connection.execute(
      `SELECT A.NOMBRE_ARE,
              C.NOMBRE_OPSC,
              CASE 
                WHEN C.MODULO_OPSC = 1 THEN 'DASHBOARD'
                WHEN C.MODULO_OPSC = 2 THEN 'PROCESOS'
                ELSE 'MANTENIMIENTO'
              END MODULO,
              C.DESCRIPCION_OPSC
        FROM AREA A
            LEFT JOIN PERMISO B ON A.ID_ARE = B.ID_ARE
            LEFT JOIN OPCION_SC C ON C.ID_OPSC = B.ID_OPSC
        ${queryArea}
        ORDER BY C.ID_OPSC`
    );

    const areaData = datosArea.rows.map(item => ({
      area: item[0],
      nombre: item[1],
      modulo: item[2],
      descripcion: item[3]
    }));

    const doc = new PDFDocument({ layout: 'landscape' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="rptArea.pdf"');

    doc.pipe(res);

    const pageWidth = doc.page.width;
    const textPadding = 40;
    const sectionHeight = 20;

    doc.fontSize(23).font('Helvetica-Bold').text('Reporte de Accesos por Area', textPadding, 40, {
      align: 'center'
    });
    doc.fontSize(9).font('Helvetica').text(`Fecha: ${fechaActual}`, 0, 70, {
      align: 'right'
    });

    let startY = 100;

    const colWidth = [150, 150, 100, 340];
    const tableWidth = pageWidth - textPadding * 2;

    doc.fontSize(12).font('Helvetica-Bold');
    doc.rect(textPadding, startY, tableWidth, sectionHeight).fill('#1e224d').stroke();
    doc.fillColor('white').text('Área', textPadding, startY + 5, { width: colWidth[0] });
    doc.text('Nombre Opcion', textPadding + colWidth[0], startY + 5, { width: colWidth[1] });
    doc.text('Modulo', textPadding + colWidth[0] + colWidth[1], startY + 5, { width: colWidth[2] });
    doc.text('Descripción', textPadding + colWidth[0] + colWidth[1] + colWidth[2], startY + 5, { width: colWidth[3] });

    doc.fontSize(9).fillColor('black').font('Helvetica');
    for (const area of areaData) {
      startY += sectionHeight;
      doc.rect(textPadding, startY, tableWidth, sectionHeight).stroke();

      const maxLength = {
        area: 20,
        nombre: 50,
        modulo: 20,
        descripcion: 70
      };

      const cutText = (text, length) => {
        return text.length > length ? text.substring(0, length) + '...' : text;
      };

      doc.text(cutText(area.area, maxLength.area), textPadding, startY + 5, { width: colWidth[0] });
      doc.text(cutText(area.nombre, maxLength.nombre), textPadding + colWidth[0], startY + 5, { width: colWidth[1] });
      doc.text(cutText(area.modulo, maxLength.modulo), textPadding + colWidth[0] + colWidth[1], startY + 5, { width: colWidth[2] });
      doc.text(cutText(area.descripcion, maxLength.descripcion), textPadding + colWidth[0] + colWidth[1] + colWidth[2], startY + 5, { width: colWidth[3] });
      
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

const reporteAreaExcel = async (area, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    let queryArea;
    if( area != "0" ){
      queryArea = `WHERE A.ID_ARE = '${area}'`;
    }else{
      queryArea = `--`;
    }

    const datosArea = await connection.execute(
      `SELECT A.NOMBRE_ARE,
              C.NOMBRE_OPSC,
              CASE 
                WHEN C.MODULO_OPSC = 1 THEN 'DASHBOARD'
                WHEN C.MODULO_OPSC = 2 THEN 'PROCESOS'
                ELSE 'MANTENIMIENTO'
              END MODULO,
              C.DESCRIPCION_OPSC
        FROM AREA A
            LEFT JOIN PERMISO B ON A.ID_ARE = B.ID_ARE
            LEFT JOIN OPCION_SC C ON C.ID_OPSC = B.ID_OPSC
        ${queryArea}
        ORDER BY C.ID_OPSC`
    );

    const areaData = datosArea.rows.map(item => ({
      area: item[0],
      nombre: item[1],
      modulo: item[2],
      descripcion: item[3]
    }));

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Reporte de Accesos');

    worksheet.columns = [
      { header: 'Area', key: 'area', width: 30 },
      { header: 'Nombre', key: 'nombre', width: 30 },
      { header: 'Modulo', key: 'modulo', width: 20 },
      { header: 'Descripcion', key: 'descripcion', width: 100 }
    ];

    areaData.forEach(data => worksheet.addRow(data));

    worksheet.addTable({
      name: 'AreaReporte',
      ref: 'A1',
      headerRow: true,
      columns: worksheet.columns.map(col => ({ name: col.header })),
      rows: areaData.map(data => Object.values(data)),
      style: {
        theme: 'TableStyleMedium2',
        showRowStripes: true,
      },
    });

    const fileName = `rptArea_${fechaActual}.xlsx`;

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

module.exports = { reporteAreaPdf, reporteAreaExcel };
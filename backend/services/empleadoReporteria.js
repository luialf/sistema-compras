const { getPool } = require('../config/dbConfig');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const moment = require('moment-timezone');

const reporteEmpleadoPdf = async (estatus, puesto, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    let queryPuesto;
    let queryEstatus;
    if( puesto != "0" ){
      queryPuesto = `WHERE B.ID_PUE = ${puesto}`;
      queryEstatus = `AND A.ACTIVO_EMP = '${estatus}'`;
    }else{
      queryPuesto = "--";
      queryEstatus = `WHERE A.ACTIVO_EMP = '${estatus}'`;
    }

    const datosEmpleado = await connection.execute(
      `SELECT A.NOMBRE_EMP,
              B.NOMBRE_PUE,
              C.NOMBRE_ARE,
              A.DIRECCION_EMP,
              A.TELEFONO_EMP,
              A.EMAIL
        FROM EMPLEADO A
            LEFT JOIN PUESTO B ON A.ID_PUE = B.ID_PUE
            LEFT JOIN AREA C ON B.ID_ARE = C.ID_ARE
        ${queryPuesto}
            ${queryEstatus}
        ORDER BY A.ID_EMP`
    );

    const empleadoData = datosEmpleado.rows.map(item => ({
      empleado: item[0],
      puesto: item[1],
      area: item[2],
      direccion: item[3],
      telefono: item[4],
      email: item[5]
    }));

    const doc = new PDFDocument({ layout: 'landscape' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="rptEmpleado.pdf"');

    doc.pipe(res);

    const pageWidth = doc.page.width;
    const textPadding = 40;
    const sectionHeight = 20;

    doc.fontSize(23).font('Helvetica-Bold').text('Reporte de Empleados', textPadding, 40, {
      align: 'center'
    });
    doc.fontSize(9).font('Helvetica').text(`Fecha: ${fechaActual}`, 0, 70, {
      align: 'right'
    });

    let startY = 100;

    const colWidth = [150, 100, 100, 190, 60, 200];
    const tableWidth = pageWidth - textPadding * 2;

    doc.fontSize(12).font('Helvetica-Bold');
    doc.rect(textPadding, startY, tableWidth, sectionHeight).fill('#1e224d').stroke();
    doc.fillColor('white').text('Empleado', textPadding, startY + 5, { width: colWidth[0] });
    doc.text('Puesto', textPadding + colWidth[0], startY + 5, { width: colWidth[1] });
    doc.text('Área', textPadding + colWidth[0] + colWidth[1], startY + 5, { width: colWidth[2] });
    doc.text('Dirección', textPadding + colWidth[0] + colWidth[1] + colWidth[2], startY + 5, { width: colWidth[3] });
    doc.text('Teléfono', textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3], startY + 5, { width: colWidth[4] });
    doc.text('Email', textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + colWidth[4], startY + 5, { width: colWidth[5] });

    doc.fontSize(9).fillColor('black').font('Helvetica');
    for (const empleado of empleadoData) {
      startY += sectionHeight;
      doc.rect(textPadding, startY, tableWidth, sectionHeight).stroke();

      const maxLength = {
        empleado: 30,
        puesto: 12,
        area: 12,
        direccion: 35,
        telefono: 10,
        email: 20,
      };

      const cutText = (text, length) => {
        return text.length > length ? text.substring(0, length) + '...' : text;
      };

      doc.text(cutText(empleado.empleado, maxLength.empleado), textPadding, startY + 5, { width: colWidth[0] });
      doc.text(cutText(empleado.puesto, maxLength.puesto), textPadding + colWidth[0], startY + 5, { width: colWidth[1] });
      doc.text(cutText(empleado.area, maxLength.area), textPadding + colWidth[0] + colWidth[1], startY + 5, { width: colWidth[2] });
      doc.text(cutText(empleado.direccion, maxLength.direccion), textPadding + colWidth[0] + colWidth[1] + colWidth[2], startY + 5, { width: colWidth[3] });
      doc.text(cutText(empleado.telefono, maxLength.telefono), textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3], startY + 5, { width: colWidth[4] });
      doc.text(cutText(empleado.email, maxLength.email), textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + colWidth[4], startY + 5, { width: colWidth[5] });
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

const reporteEmpleadoExcel = async (estatus, puesto, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    let queryPuesto;
    let queryEstatus;
    if (puesto != "0") {
      queryPuesto = `WHERE B.ID_PUE = ${puesto}`;
      queryEstatus = `AND A.ACTIVO_EMP = '${estatus}'`;
    } else {
      queryPuesto = "--";
      queryEstatus = `WHERE A.ACTIVO_EMP = '${estatus}'`;
    }

    const datosEmpleado = await connection.execute(
      `SELECT A.NOMBRE_EMP,
              B.NOMBRE_PUE,
              C.NOMBRE_ARE,
              A.DIRECCION_EMP,
              A.TELEFONO_EMP,
              A.EMAIL
        FROM EMPLEADO A
            LEFT JOIN PUESTO B ON A.ID_PUE = B.ID_PUE
            LEFT JOIN AREA C ON B.ID_ARE = C.ID_ARE
        ${queryPuesto}
            ${queryEstatus}
        ORDER BY A.ID_EMP`
    );

    const empleadoData = datosEmpleado.rows.map(item => ({
      empleado: item[0],
      puesto: item[1],
      area: item[2],
      direccion: item[3],
      telefono: item[4],
      email: item[5]
    }));

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Reporte de Empleados');

    worksheet.columns = [
      { header: 'Empleado', key: 'empleado', width: 30 },
      { header: 'Puesto', key: 'puesto', width: 20 },
      { header: 'Área', key: 'area', width: 20 },
      { header: 'Dirección', key: 'direccion', width: 40 },
      { header: 'Teléfono', key: 'telefono', width: 15 },
      { header: 'Email', key: 'email', width: 30 }
    ];

    empleadoData.forEach(data => worksheet.addRow(data));

    worksheet.addTable({
      name: 'EmpleadoReporte',
      ref: 'A1',
      headerRow: true,
      columns: worksheet.columns.map(col => ({ name: col.header })),
      rows: empleadoData.map(data => Object.values(data)),
      style: {
        theme: 'TableStyleMedium2',
        showRowStripes: true,
      },
    });

    const fileName = `rptEmpleado_${fechaActual}.xlsx`;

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

module.exports = { reporteEmpleadoPdf, reporteEmpleadoExcel };
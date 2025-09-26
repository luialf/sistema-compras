const { getPool } = require('../config/dbConfig');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const moment = require('moment-timezone');

const reporteUsuarioPdf = async (estatus, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    let queryEstatus;
    if( estatus != "0" ){
      queryEstatus = `WHERE A.ACTIVO_USR = '${estatus}'`;
    }else{
      queryEstatus = `--`;
    }

    const datosUsuario = await connection.execute(
      `SELECT B.NOMBRE_EMP,
              A.USUARIO_USR,
              A.ACTIVO_USR
        FROM USUARIO A
            LEFT JOIN EMPLEADO B ON A.ID_EMP = B.ID_EMP
        ${queryEstatus}
        ORDER BY A.ID_USR`
    );

    const usuarioData = datosUsuario.rows.map(item => ({
      empleado: item[0],
      usuario: item[1],
      activo: item[2]
    }));

    const doc = new PDFDocument();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="rptUsuario.pdf"');

    doc.pipe(res);

    const pageWidth = doc.page.width;
    const textPadding = 40;
    const sectionHeight = 20;

    doc.fontSize(23).font('Helvetica-Bold').text('Reporte de Usuarios', textPadding, 40, {
      align: 'center'
    });
    doc.fontSize(9).font('Helvetica').text(`Fecha: ${fechaActual}`, 0, 70, {
      align: 'right'
    });

    let startY = 100;

    const colWidth = [200, 200, 100];
    const tableWidth = pageWidth - textPadding * 2;

    doc.fontSize(12).font('Helvetica-Bold');
    doc.rect(textPadding, startY, tableWidth, sectionHeight).fill('#1e224d').stroke();
    doc.fillColor('white').text('Empleado', textPadding, startY + 5, { width: colWidth[0] });
    doc.text('Usuario', textPadding + colWidth[0], startY + 5, { width: colWidth[1] });
    doc.text('Activo', textPadding + colWidth[0] + colWidth[1], startY + 5, { width: colWidth[2] });

    doc.fontSize(9).fillColor('black').font('Helvetica');
    for (const usuario of usuarioData) {
      startY += sectionHeight;
      doc.rect(textPadding, startY, tableWidth, sectionHeight).stroke();

      const maxLength = {
        empleado: 100,
        usuario: 100,
        activo: 3
      };

      const cutText = (text, length) => {
        return text.length > length ? text.substring(0, length) + '...' : text;
      };

      doc.text(cutText(usuario.empleado, maxLength.empleado), textPadding, startY + 5, { width: colWidth[0] });
      doc.text(cutText(usuario.usuario, maxLength.usuario), textPadding + colWidth[0], startY + 5, { width: colWidth[1] });
      doc.text(cutText(usuario.activo, maxLength.activo), textPadding + colWidth[0] + colWidth[1], startY + 5, { width: colWidth[2] });
      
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

const reporteUsuarioExcel = async (estatus, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    let queryEstatus;
    if( estatus != "0" ){
      queryEstatus = `WHERE A.ACTIVO_USR = '${estatus}'`;
    }else{
      queryEstatus = `--`;
    }

    const datosUsuario = await connection.execute(
      `SELECT B.NOMBRE_EMP,
              A.USUARIO_USR,
              A.ACTIVO_USR
        FROM USUARIO A
            LEFT JOIN EMPLEADO B ON A.ID_EMP = B.ID_EMP
        ${queryEstatus}
        ORDER BY A.ID_USR`
    );

    const usuarioData = datosUsuario.rows.map(item => ({
      empleado: item[0],
      usuario: item[1],
      activo: item[2]
    }));

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Reporte de Usuarios');

    worksheet.columns = [
      { header: 'Empleado', key: 'empleado', width: 50 },
      { header: 'Usuario', key: 'puesto', width: 30 },
      { header: 'Activo', key: 'area', width: 10 }
    ];

    usuarioData.forEach(data => worksheet.addRow(data));

    worksheet.addTable({
      name: 'UsuarioReporte',
      ref: 'A1',
      headerRow: true,
      columns: worksheet.columns.map(col => ({ name: col.header })),
      rows: usuarioData.map(data => Object.values(data)),
      style: {
        theme: 'TableStyleMedium2',
        showRowStripes: true,
      },
    });

    const fileName = `rptUsuario_${fechaActual}.xlsx`;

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

module.exports = { reporteUsuarioPdf, reporteUsuarioExcel };
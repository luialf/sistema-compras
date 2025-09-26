const { getPool } = require('../config/dbConfig');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const moment = require('moment-timezone');

const reporteProductoPdf = async (proveedor, producto, area, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    let queryProveedor;
    let queryProducto;
    let queryArea = `WHERE C.ID_ARE = ${area}`;
    if( proveedor == "0" && producto == "0" ) {
      queryProveedor = `--`;
      queryProducto = `--`;
    }else if( producto == "0" && proveedor != "0" ) {
      queryProveedor = `AND B.ID_PROV = ${proveedor}`;
      queryProducto = `--`;
    }else if( proveedor == "0" && producto != "0" ){
      queryProveedor = `--`;
      queryProducto = `AND A.ID_PROD = ${producto}`;
    }else{
      queryProveedor = `AND B.ID_PROV = ${proveedor}`;
      queryProducto = `AND A.ID_PROD = ${producto}`;
    }

    const datosProducto = await connection.execute(
      `SELECT B.NOMBRE_PROV,
              C.NOMBRE_ARE,
              A.NOMBRE_PROD,
              A.DESCRIPCION_PROD,
              A.CANTIDAD
        FROM PRODUCTO A
            LEFT JOIN PROVEEDOR B ON A.ID_PROV = B.ID_PROV
            LEFT JOIN AREA C ON A.ID_ARE = C.ID_ARE
            ${queryArea}
            ${queryProveedor}
            ${queryProducto}
        ORDER BY A.ID_PROD`
    );

    const productoData = datosProducto.rows.map(item => ({
      proveedor: item[0],
      area: item[1],
      producto: item[2],
      descripcion: item[3],
      cantidad: item[4]
    }));

    const doc = new PDFDocument({ layout: 'landscape' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="rptProductopdf"');

    doc.pipe(res);

    const pageWidth = doc.page.width;
    const textPadding = 40;
    const sectionHeight = 20;

    doc.fontSize(23).font('Helvetica-Bold').text('Reporte de Productos', textPadding, 40, {
      align: 'center'
    });
    doc.fontSize(9).font('Helvetica').text(`Fecha: ${fechaActual}`, 0, 70, {
      align: 'right'
    });

    let startY = 100;

    const colWidth = [150, 100, 150, 240, 60];
    const tableWidth = pageWidth - textPadding * 2;

    doc.fontSize(12).font('Helvetica-Bold');
    doc.rect(textPadding, startY, tableWidth, sectionHeight).fill('#1e224d').stroke();
    doc.fillColor('white').text('Proveedor', textPadding, startY + 5, { width: colWidth[0] });
    doc.text('Area', textPadding + colWidth[0], startY + 5, { width: colWidth[1] });
    doc.text('Producto', textPadding + colWidth[0] + colWidth[1], startY + 5, { width: colWidth[2] });
    doc.text('Descripcion', textPadding + colWidth[0] + colWidth[1] + colWidth[2], startY + 5, { width: colWidth[3] });
    doc.text('Cantidad', textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3], startY + 5, { width: colWidth[4] });

    doc.fontSize(9).fillColor('black').font('Helvetica');
    for (const producto of productoData) {
      startY += sectionHeight;
      doc.rect(textPadding, startY, tableWidth, sectionHeight).stroke();

      const maxLength = {
        proveedor: 30,
        area: 12,
        producto: 30,
        descripcion: 50,
        cantidad: 10
      };

      const cutText = (text, length) => {
        return text.length > length ? text.substring(0, length) + '...' : text;
      };

      doc.text(cutText(producto.proveedor, maxLength.proveedor), textPadding, startY + 5, { width: colWidth[0] });
      doc.text(cutText(producto.area, maxLength.area), textPadding + colWidth[0], startY + 5, { width: colWidth[1] });
      doc.text(cutText(producto.producto, maxLength.producto), textPadding + colWidth[0] + colWidth[1], startY + 5, { width: colWidth[2] });
      doc.text(cutText(producto.descripcion, maxLength.descripcion), textPadding + colWidth[0] + colWidth[1] + colWidth[2], startY + 5, { width: colWidth[3] });
      doc.text(cutText(producto.cantidad, maxLength.cantidad), textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3], startY + 5, { width: colWidth[4] });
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

const reporteProductoExcel = async (proveedor, producto, area, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    let queryProveedor;
    let queryProducto;
    let queryArea = `WHERE C.ID_ARE = ${area}`;
    if( proveedor == "0" && producto == "0" ) {
      queryProveedor = `--`;
      queryProducto = `--`;
    }else if( producto == "0" && proveedor != "0" ) {
      queryProveedor = `AND B.ID_PROV = ${proveedor}`;
      queryProducto = `--`;
    }else if( proveedor == "0" && producto != "0" ){
      queryProveedor = `--`;
      queryProducto = `AND A.ID_PROD = ${producto}`;
    }else{
      queryProveedor = `AND B.ID_PROV = ${proveedor}`;
      queryProducto = `AND A.ID_PROD = ${producto}`;
    }

    const datosProducto = await connection.execute(
      `SELECT B.NOMBRE_PROV,
              C.NOMBRE_ARE,
              A.NOMBRE_PROD,
              A.DESCRIPCION_PROD,
              A.CANTIDAD
        FROM PRODUCTO A
            LEFT JOIN PROVEEDOR B ON A.ID_PROV = B.ID_PROV
            LEFT JOIN AREA C ON A.ID_ARE = C.ID_ARE
            ${queryArea}
            ${queryProveedor}
            ${queryProducto}
        ORDER BY A.ID_PROD`
    );

    const productoData = datosProducto.rows.map(item => ({
      proveedor: item[0],
      area: item[1],
      producto: item[2],
      descripcion: item[3],
      cantidad: item[4]
    }));

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Reporte de Productos');

    worksheet.columns = [
      { header: 'Proveedor', key: 'proveedor', width: 30 },
      { header: 'Área', key: 'area', width: 20 },
      { header: 'Producto', key: 'producto', width: 20 },
      { header: 'Descripción', key: 'descripcion', width: 40 },
      { header: 'Cantidad', key: 'cantidad', width: 15 }
    ];

    productoData.forEach(data => worksheet.addRow(data));

    worksheet.addTable({
      name: 'ProductoReporte',
      ref: 'A1',
      headerRow: true,
      columns: worksheet.columns.map(col => ({ name: col.header })),
      rows: productoData.map(data => Object.values(data)),
      style: {
        theme: 'TableStyleMedium2',
        showRowStripes: true,
      },
    });

    const fileName = `rptProducto_${fechaActual}.xlsx`;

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

module.exports = { reporteProductoPdf, reporteProductoExcel };
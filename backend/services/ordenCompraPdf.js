const { getPool } = require('../config/dbConfig');
const PDFDocument = require('pdfkit');
const moment = require('moment-timezone');

const generarOcPdf = async (id, idProv, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    const datosSolicitud = await connection.execute(
      `SELECT B.NOMBRE_EMP AUTORIZADOR,
              A.FECHA_SOLC,
              A.NO_SOLC
        FROM SOLICITUD_COMPRA A 
            LEFT JOIN EMPLEADO B ON A.GERENTE_FINANCIERO = B.ID_EMP
        WHERE A.ID_SOLC = :id`, [id]
    );
    const noSolicitud = datosSolicitud.rows[0][2];
    const fechaSolicitud = datosSolicitud.rows[0][1];
    const nombreAutorizador = datosSolicitud.rows[0][0];

    const datosProveedor = await connection.execute(
      `SELECT * FROM PROVEEDOR WHERE ID_PROV = :idProv`, [idProv]
    );
    const nombreProveedor = datosProveedor.rows[0][1];
    const direccionProveedor = datosProveedor.rows[0][2];
    const nitProveedor = datosProveedor.rows[0][3];
    const telefonoProveedor = datosProveedor.rows[0][4];
    const correoProveedor = datosProveedor.rows[0][5];

    const correlativo = await connection.execute(
      `SELECT ID_COT FROM COTIZACION WHERE ID_PROV = :idProv AND ID_SOLC = :id`, [idProv, id]
    );
    const idCot = correlativo.rows[0][0];

    const cotizacionFinal = await connection.execute(
      `SELECT B.NOMBRE_PROD,
              A.PRECIO_DCOT,
              A.CANTIDAD_DCOT,
              A.TOTAL_DCOT
        FROM DETALLE_COTIZACION A
            LEFT JOIN PRODUCTO B ON A.ID_PROD = B.ID_PROD
        WHERE ID_COT = :idCot`, [idCot]
    );

    const cotizacionData = cotizacionFinal.rows.map(item => ({
      nombreProducto: item[0],
      precioUnitario: item[1],
      cantidad: item[2],
      total: item[3]
    }));

    const doc = new PDFDocument();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="orden_compra.pdf"');

    doc.pipe(res);

    const pageWidth = doc.page.width;
    const textPadding = 40;
    const sectionHeight = 20;

    doc.fontSize(14).text('INNOVA TECH', textPadding, 40);
    doc.fontSize(18).fillColor('#1e224d').text('ORDEN DE COMPRA', pageWidth - 255, 40);

    doc.fontSize(10).fillColor('black');
    doc.text('Dirección: 31 avenida 8-94 zona 7 Tikal 1', textPadding, 70);
    doc.text('Ciudad: Ciudad de Guatemala', textPadding, 85);
    doc.text('Código Postal: 01007', textPadding, 100);
    doc.text('Teléfono: 4959 1667', textPadding, 115);

    doc.text(`Fecha Actual: ${fechaActual}`, pageWidth - 200, 70);
    doc.text(`Fecha Solicito: ${fechaSolicitud}`, pageWidth - 200, 85);
    doc.text(`Solicitud No: ${noSolicitud}`, pageWidth - 210, 100);

    doc.rect(textPadding, 140, 200, sectionHeight).fill('#1e224d').stroke();
    doc.fillColor('white').fontSize(14).text('Proveedor', textPadding + 5, 145);

    doc.rect(pageWidth - 240, 140, 200, sectionHeight).fill('#1e224d').stroke();
    doc.fillColor('white').fontSize(14).text('Dirección de entrega', pageWidth - 230, 145);

    doc.fontSize(10).fillColor('black');
    doc.text(`${nombreProveedor}`, textPadding, 165);
    doc.text(`${direccionProveedor}`, textPadding, 180);
    doc.text(`${nitProveedor}`, textPadding, 195);
    doc.text(`${correoProveedor}`, textPadding, 210);
    doc.text(`${telefonoProveedor}`, textPadding, 225);

    doc.text('31 avenida 8-94 zona 7 Tikal 1', pageWidth - 240, 165);
    doc.text('4959 1667', pageWidth - 240, 180);

    let startY = 260;
    const colWidth = [30, 220, 80, 110, 120];
    const tableWidth = pageWidth - (textPadding * 2);

    doc.rect(textPadding, startY, tableWidth, sectionHeight).fill('#1e224d').stroke();
    doc.fillColor('white').fontSize(10);
    doc.text('No.', textPadding + 5, startY + 5);
    doc.text('Producto', textPadding + colWidth[0] + 5, startY + 5);
    doc.text('Cantidad', textPadding + colWidth[0] + colWidth[1] + 5, startY + 5);
    doc.text('Precio Unitario', textPadding + colWidth[0] + colWidth[1] + colWidth[2] + 5, startY + 5);
    doc.text('Total', textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + 5, startY + 5);

    doc.fillColor('black');
    let numero = 1;
    let total = 0;
    for (const cot of cotizacionData) {
      startY += sectionHeight;
      doc.rect(textPadding, startY, tableWidth, sectionHeight).stroke();

      doc.text(numero, textPadding + 5, startY + 5);
      doc.text(cot.nombreProducto, textPadding + colWidth[0] + 5, startY + 5);
      doc.text(cot.cantidad, textPadding + colWidth[0] + colWidth[1] + 5, startY + 5);
      doc.text(cot.precioUnitario, textPadding + colWidth[0] + colWidth[1] + colWidth[2] + 5, startY + 5);
      doc.text(cot.total, textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + 5, startY + 5);
      total = total + cot.total;
      numero++;
    }

    startY += sectionHeight;
    doc.rect(textPadding, startY, tableWidth, sectionHeight).fill('#1e224d').stroke();
    doc.fillColor('white').text('Total', textPadding + colWidth[0] + colWidth[1] + colWidth[2] + 5, startY + 5);
    doc.fillColor('white').text(total, textPadding + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + 5, startY + 5);

    startY += 40;
    doc.fillColor('black');
    doc.text('Autorizado por:', textPadding, startY);
    doc.rect(textPadding, startY + 20, 200, 50).stroke();
    doc.text(nombreAutorizador, textPadding + 5, startY + 30);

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

module.exports = { generarOcPdf };
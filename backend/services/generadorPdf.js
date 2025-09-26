const { getPool } = require('../config/dbConfig');
const PDFDocument = require('pdfkit');
const moment = require('moment-timezone');

const generarCotizacionPdf = async (id, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    const datosSolicitud = await connection.execute(
      `SELECT * FROM SOLICITUD_COMPRA WHERE ID_SOLC = :id`, [id]
    );
    const noSolicitud = datosSolicitud.rows[0][7];

    const cotizacion = await connection.execute(
      `SELECT A.ID_COT,
              B.NOMBRE_PROV,
              A.FECHA_COT
        FROM COTIZACION A
            LEFT JOIN PROVEEDOR B ON A.ID_PROV = B.ID_PROV
        WHERE ID_SOLC = :id`, [id]
    );

    const cotizacionData = cotizacion.rows.map(item => ({
      idCot: item[0],
      proveedor: item[1],
      fechaCotizacion: item[2]
    }));

    const doc = new PDFDocument();
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="cotizacion.pdf"');

    doc.pipe(res);
    const pageWidth = doc.page.width;
    const textPadding = 100;

    doc.fontSize(20).text(`Cotizaciónes de Solicitud No. ${noSolicitud}`, textPadding, 50, 
    {
      align: 'center',
      width: pageWidth - textPadding * 2,
    });

    doc.fontSize(8).text(`Fecha: ${fechaActual}`, 450, 100);

    let currentY = 130;
    for (const cot of cotizacionData) {
      const idCot = cot.idCot;
      const proveedor = cot.proveedor;
      const fechaCotizacion = cot.fechaCotizacion;

      doc.fontSize(10).text(`${proveedor}`, 50, currentY);
      doc.fontSize(10).text(`Fecha: ${fechaCotizacion}`, 450, currentY, { align: 'right' });

      currentY += 20;

      doc.fontSize(10);
      doc.text('No.', 50, currentY);
      doc.text('Producto', 100, currentY);
      doc.text('Cantidad', 250, currentY);
      doc.text('Precio Unitario', 350, currentY);
      doc.text('Total', 450, currentY);

      doc.moveTo(50, currentY + 15).lineTo(550, currentY + 15).stroke();

      const detalleCotizacion = await connection.execute(
        `SELECT B.NOMBRE_PROD,
                A.PRECIO_DCOT,
                A.CANTIDAD_DCOT,
                A.TOTAL_DCOT
          FROM DETALLE_COTIZACION A
              LEFT JOIN PRODUCTO B ON A.ID_PROD = B.ID_PROD
          WHERE A.ID_COT = :idCot`, [idCot]
      );

      const detalleCotizacionData = detalleCotizacion.rows.map(item => ({
        producto: item[0],
        precioUnitario: item[1],
        cantidad: item[2],
        total: item[3]
      }));

      currentY += 20;
      let numero = 1;

      for (const dCot of detalleCotizacionData) {
        doc.text(numero, 50, currentY);
        doc.text(dCot.producto, 100, currentY);
        doc.text(dCot.cantidad, 250, currentY);
        doc.text(dCot.precioUnitario.toFixed(2), 350, currentY);
        doc.text(dCot.total.toFixed(2), 450, currentY);

        doc.moveTo(50, currentY + 15).lineTo(550, currentY + 15).stroke();

        currentY += 20;
        numero++;
      }

      doc.text('Total', 350, currentY + 8);
      doc.text(
        detalleCotizacionData.reduce((acc, curr) => acc + curr.total, 0).toFixed(2),
        450, currentY + 8
      );

      currentY += 40;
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

module.exports = { generarCotizacionPdf };
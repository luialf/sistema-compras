const { getPool } = require('../config/dbConfig');
const axios = require('axios');
const PDFDocument = require('pdfkit');
const moment = require('moment-timezone');

const cambiarEstatusOC = async (id) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `UPDATE SOLICITUD_COMPRA SET  ID_ESSOL = 6 WHERE ID_SOLC = :id`,
      { id }
    );

    if (result.rowsAffected > 0) {
      await connection.commit();
      return 1;
    } else {
      await connection.rollback();
      return 0;
    }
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

const obtenerOrdenesCompra = async (idEmp) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_SOLC,
              A.NO_SOLC,
              B.NOMBRE_EMP,
              C.NOMBRE_ESSOL,
              A.ID_PROV,
              D.NOMBRE_PROV,
              A.FECHA_SOLC,
              A.AUXILIAR_COMPRA,
              E.NOMBRE_EMP AUXILIAR
        FROM SOLICITUD_COMPRA A
            LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
            LEFT JOIN ESTATUS_SOLICITUD C ON A.ID_ESSOL = C.ID_ESSOL
            LEFT JOIN PROVEEDOR D ON A.ID_PROV = D.ID_PROV
            LEFT JOIN EMPLEADO E ON A.AUXILIAR_COMPRA = E.ID_EMP
        WHERE A.AUXILIAR_COMPRA = :idEmp
            AND A.ID_ESSOL = 6`,
      [idEmp]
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

const finalizarOrdenCompra = async (id, idProv, nombreEssol, idAux, nombreAuxiliar, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");
    const horaActual = moment().tz("America/Guatemala").format("HH:mm:ss");

    await connection.execute( `UPDATE SOLICITUD_COMPRA SET ID_ESSOL = 7 WHERE ID_SOLC = :id`, { id });

    const idLogProc = await connection.execute(
      `SELECT CASE WHEN MAX(ID_LOG)+1 IS NULL THEN 1 ELSE MAX(ID_LOG)+1 END CORRELATIVO FROM LOG_PROCESO_SOLICITUD`
    );
    const idLog = idLogProc.rows[0][0];

    await connection.execute(
      `INSERT INTO LOG_PROCESO_SOLICITUD VALUES(:idLog, :id, :nombreAuxiliar, :nombreEssol, 'FINALIZADO', 'Finalizo de forma exitosa la solicitud.', :fechaActual)`,
      { idLog, id, nombreAuxiliar, nombreEssol, fechaActual }
    );

    const correlativoFac = await connection.execute(
      `SELECT CASE WHEN MAX(ID_FAC)+1 IS NULL THEN 1 ELSE MAX(ID_FAC)+1 END CORRELATIVO FROM FACTURA`
    );
    const idFac = correlativoFac.rows[0][0];

    await connection.execute(
      `INSERT INTO FACTURA VALUES(:idFac, :idProv, :fechaActual, :horaActual, '11275066-4')`,
      { idFac, idProv, fechaActual, horaActual, fechaActual }
    );

    const correlativo = await connection.execute(
      `SELECT ID_COT FROM COTIZACION WHERE ID_PROV = :idProv AND ID_SOLC = :id`, [idProv, id]
    );
    const idCot = correlativo.rows[0][0];

    const cotizacionFinal = await connection.execute(
      `SELECT A.ID_PROD,
              B.NOMBRE_PROD,
              A.PRECIO_DCOT,
              A.CANTIDAD_DCOT,
              A.TOTAL_DCOT
        FROM DETALLE_COTIZACION A
            LEFT JOIN PRODUCTO B ON A.ID_PROD = B.ID_PROD
        WHERE ID_COT = :idCot`, [idCot]
    );

    const cotizacionData = cotizacionFinal.rows.map(item => ({
      idProd: item[0],
      nombreProducto: item[1],
      precioUnitario: item[2],
      cantidad: item[3],
      total: item[4]
    }));

    const datosProveedor = await connection.execute(
      `SELECT * FROM PROVEEDOR WHERE ID_PROV = :idProv`, [idProv]
    );
    const nombreProveedor = datosProveedor.rows[0][1];
    const direccionProveedor = datosProveedor.rows[0][2];
    const nitProveedor = datosProveedor.rows[0][3];
    const telefonoProveedor = datosProveedor.rows[0][4];
    const correoProveedor = datosProveedor.rows[0][5];

    const doc = new PDFDocument();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="factura.pdf"');

    doc.pipe(res);

    const pageWidth = doc.page.width;
    const sectionHeight = 20;

    doc.fontSize(10).text(`Fecha de emisión: ${fechaActual} Hora Emisión: ${horaActual}`, {
        align: 'center',
    });

    doc.moveDown(2);

    doc.fontSize(16).text(nombreProveedor, { align: 'center', lineGap: 5 });
    doc.fontSize(10).text(`Dirección: ${direccionProveedor}`, { align: 'center' });
    doc.text(`Teléfono: ${telefonoProveedor}`, { align: 'center' });
    doc.text(`Correo: ${correoProveedor}`, { align: 'center' });
    doc.text(`Nit: ${nitProveedor}`, { align: 'center' });

    doc.moveDown(2);

    doc.fontSize(14).text('Datos del Cliente', { align: 'center' });
    doc.fontSize(10).text(`Nombre: Innova Tech`, { align: 'center' });
    doc.text(`Dirección: 31 avenida 8-94 zona 7 Tikal 1`, { align: 'center' });
    doc.text(`Teléfono: 4959 1667`, { align: 'center' });
    doc.text(`Nit: 11256455-7`, { align: 'center' });

    doc.moveDown(2);

    let startY = doc.y + 10;
    const colWidth = [30, 120, 80, 100, 80];
    const tableWidth = colWidth.reduce((a, b) => a + b, 0);
    const tableStartX = (pageWidth - tableWidth) / 2;

    doc.rect(tableStartX, startY, tableWidth, sectionHeight).fill('#1e224d').stroke();
    doc.fillColor('white').fontSize(10);
    doc.text('No.', tableStartX + 5, startY + 5);
    doc.text('Producto', tableStartX + colWidth[0] + 5, startY + 5);
    doc.text('Cantidad', tableStartX + colWidth[0] + colWidth[1] + 5, startY + 5);
    doc.text('Precio Unitario', tableStartX + colWidth[0] + colWidth[1] + colWidth[2] + 5, startY + 5);
    doc.text('Total', tableStartX + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + 5, startY + 5);

    doc.fillColor('black');
    let numero = 1;
    let subtotal = 0;

    let tablaHTML = "🛒 **Productos Solicitados**\n\n";
    for (const cot of cotizacionData) {
      const idProd = cot.idProd;
      const nombreProducto = cot.nombreProducto;
      const cantidad = cot.cantidad;
      const precioUnitario = cot.precioUnitario;
      const total = cot.total;

      const correlativoDeFac = await connection.execute(
        `SELECT CASE WHEN MAX(ID_DETF)+1 IS NULL THEN 1 ELSE MAX(ID_DETF)+1 END CORRELATIVO FROM DETALLE_FACTURA`
      );
      const idDetf = correlativoDeFac.rows[0][0];
  
      await connection.execute(
        `INSERT INTO DETALLE_FACTURA VALUES(:idDetf, :idFac, :idProd, :cantidad, :precioUnitario, :total)`,
        { idDetf, idFac, idProd, cantidad, precioUnitario, total }
      );

      await connection.execute(
        `UPDATE PRODUCTO
        SET CANTIDAD = CANTIDAD + :cantidad
        WHERE ID_PROD = :idProd`,
        { cantidad, idProd }
      );

      startY += sectionHeight;
      doc.rect(tableStartX, startY, tableWidth, sectionHeight).stroke();

      doc.text(numero, tableStartX + 5, startY + 5);
      doc.text(nombreProducto, tableStartX + colWidth[0] + 5, startY + 5);
      doc.text(cantidad, tableStartX + colWidth[0] + colWidth[1] + 5, startY + 5);
      doc.text(`Q ${precioUnitario}`, tableStartX + colWidth[0] + colWidth[1] + colWidth[2] + 5, startY + 5);
      doc.text(`Q ${total}`, tableStartX + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + 5, startY + 5);

      subtotal = subtotal + total;

      tablaHTML += `✅ ${numero}. ${nombreProducto} - Cantidad: ${cantidad}\n`;

      numero++;
    }

    startY += sectionHeight + 10;
    const impuestos = subtotal * 0.12;
    const total = subtotal + impuestos;

    doc.fontSize(10).text(`Subtotal: Q ${subtotal}`, tableStartX + tableWidth - 118, startY);
    doc.text(`IVA (12%): Q ${impuestos.toFixed(2)}`, tableStartX + tableWidth - 118, startY + 15);
    doc.text(`Total: Q ${total.toFixed(2)}`, tableStartX + tableWidth - 118, startY + 30);

    doc.end();

    const correlativoOc = await connection.execute(
      `SELECT CASE WHEN MAX(ID_ODCOM)+1 IS NULL THEN 1 ELSE MAX(ID_ODCOM)+1 END CORRELATIVO FROM ORDEN_COMPRA`
    );
    const idOdcom = correlativoOc.rows[0][0];

    await connection.execute(
      `INSERT INTO ORDEN_COMPRA VALUES(:idOdcom, :idCot, :idAux, :idFac, :fechaActual, :horaActual, :total)`,
      { idOdcom, idCot, idAux, idFac, fechaActual, horaActual, total }
    );
    await connection.commit();

    const datosCorreo = await connection.execute(
      `SELECT B.NOMBRE_EMP SOLICITANTE,
              A.NO_SOLC,
              A.FECHA_SOLC,
              B.EMAIL
        FROM SOLICITUD_COMPRA A
            LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
        WHERE ID_SOLC = :id`,{id}
    );
    const usuarioSolicitante = datosCorreo.rows[0][0];
    const noSolicitud = datosCorreo.rows[0][1];
    const fechaSolicitud = datosCorreo.rows[0][2];
    const correo = datosCorreo.rows[0][3];

    const bodyHTML = `
      Estimado Usuario ${usuarioSolicitante}.\n
      Sus productos solicitados en fecha de ${fechaSolicitud}, han sido entregados y ya se encuentran en bodega para ser recogidos.\n
      Listado de Productos Solicitados:\n
      ${tablaHTML}`;

    const data = {
      email: correo,
      titulo: "Solicitud No."+noSolicitud+" Finalizada con Exito!!",
      body: bodyHTML
    };
    
    const data_json = JSON.stringify(data);
    
    enviarCorreo(data_json);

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

const descargarFactura = async (id, idProv, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");
    const horaActual = moment().tz("America/Guatemala").format("HH:mm:ss");

    const correlativo = await connection.execute(
      `SELECT ID_COT FROM COTIZACION WHERE ID_PROV = :idProv AND ID_SOLC = :id`, [idProv, id]
    );
    const idCot = correlativo.rows[0][0];

    const cotizacionFinal = await connection.execute(
      `SELECT A.ID_PROD,
              B.NOMBRE_PROD,
              A.PRECIO_DCOT,
              A.CANTIDAD_DCOT,
              A.TOTAL_DCOT
        FROM DETALLE_COTIZACION A
            LEFT JOIN PRODUCTO B ON A.ID_PROD = B.ID_PROD
        WHERE ID_COT = :idCot`, [idCot]
    );

    const cotizacionData = cotizacionFinal.rows.map(item => ({
      idProd: item[0],
      nombreProducto: item[1],
      precioUnitario: item[2],
      cantidad: item[3],
      total: item[4]
    }));

    const datosProveedor = await connection.execute(
      `SELECT * FROM PROVEEDOR WHERE ID_PROV = :idProv`, [idProv]
    );
    const nombreProveedor = datosProveedor.rows[0][1];
    const direccionProveedor = datosProveedor.rows[0][2];
    const nitProveedor = datosProveedor.rows[0][3];
    const telefonoProveedor = datosProveedor.rows[0][4];
    const correoProveedor = datosProveedor.rows[0][5];

    const doc = new PDFDocument();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="factura.pdf"');

    doc.pipe(res);

    const pageWidth = doc.page.width;
    const sectionHeight = 20;

    doc.fontSize(10).text(`Fecha de emisión: ${fechaActual} Hora Emisión: ${horaActual}`, {
        align: 'center',
    });

    doc.moveDown(2);

    doc.fontSize(16).text(nombreProveedor, { align: 'center', lineGap: 5 });
    doc.fontSize(10).text(`Dirección: ${direccionProveedor}`, { align: 'center' });
    doc.text(`Teléfono: ${telefonoProveedor}`, { align: 'center' });
    doc.text(`Correo: ${correoProveedor}`, { align: 'center' });
    doc.text(`Nit: ${nitProveedor}`, { align: 'center' });

    doc.moveDown(2);

    doc.fontSize(14).text('Datos del Cliente', { align: 'center' });
    doc.fontSize(10).text(`Nombre: Innova Tech`, { align: 'center' });
    doc.text(`Dirección: 31 avenida 8-94 zona 7 Tikal 1`, { align: 'center' });
    doc.text(`Teléfono: 4959 1667`, { align: 'center' });
    doc.text(`Nit: 11256455-7`, { align: 'center' });

    doc.moveDown(2);

    let startY = doc.y + 10;
    const colWidth = [30, 120, 80, 100, 80];
    const tableWidth = colWidth.reduce((a, b) => a + b, 0);
    const tableStartX = (pageWidth - tableWidth) / 2;

    doc.rect(tableStartX, startY, tableWidth, sectionHeight).fill('#1e224d').stroke();
    doc.fillColor('white').fontSize(10);
    doc.text('No.', tableStartX + 5, startY + 5);
    doc.text('Producto', tableStartX + colWidth[0] + 5, startY + 5);
    doc.text('Cantidad', tableStartX + colWidth[0] + colWidth[1] + 5, startY + 5);
    doc.text('Precio Unitario', tableStartX + colWidth[0] + colWidth[1] + colWidth[2] + 5, startY + 5);
    doc.text('Total', tableStartX + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + 5, startY + 5);

    doc.fillColor('black');
    let numero = 1;
    let subtotal = 0;
    for (const cot of cotizacionData) {
      const idProd = cot.idProd;
      const nombreProducto = cot.nombreProducto;
      const cantidad = cot.cantidad;
      const precioUnitario = cot.precioUnitario;
      const total = cot.total;

      startY += sectionHeight;
      doc.rect(tableStartX, startY, tableWidth, sectionHeight).stroke();

      doc.text(numero, tableStartX + 5, startY + 5);
      doc.text(nombreProducto, tableStartX + colWidth[0] + 5, startY + 5);
      doc.text(cantidad, tableStartX + colWidth[0] + colWidth[1] + 5, startY + 5);
      doc.text(`Q ${precioUnitario}`, tableStartX + colWidth[0] + colWidth[1] + colWidth[2] + 5, startY + 5);
      doc.text(`Q ${total}`, tableStartX + colWidth[0] + colWidth[1] + colWidth[2] + colWidth[3] + 5, startY + 5);

      subtotal = subtotal + total;
      numero++;
    }

    startY += sectionHeight + 10;
    const impuestos = subtotal * 0.12;
    const total = subtotal + impuestos;

    doc.fontSize(10).text(`Subtotal: Q ${subtotal}`, tableStartX + tableWidth - 118, startY);
    doc.text(`IVA (12%): Q ${impuestos.toFixed(2)}`, tableStartX + tableWidth - 118, startY + 15);
    doc.text(`Total: Q ${total.toFixed(2)}`, tableStartX + tableWidth - 118, startY + 30);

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

async function enviarCorreo(data_json){
  try {
    const response = await axios.post(
      'https://aaronletona.com/wsPhp/wsEnvioCorreo/ws/enviarCorreo', 
      data_json, 
      {
        headers: {
          'Content-Type': 'application/json',
        }
      }
    );
    
    if (response.data.codigo === 0) {
      console.log('Correo enviado exitosamente:', response.data.descripcion);
      return "1";
    } else {
      console.log('Error al enviar el correo:', response.data.descripcion);
      return "0";
    }
  } catch (error) {
    console.error('Error en la solicitud:', error.message);
    return "0";
  }
}

module.exports = { cambiarEstatusOC, obtenerOrdenesCompra, finalizarOrdenCompra, descargarFactura };
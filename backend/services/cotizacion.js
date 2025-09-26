const { getPool } = require('../config/dbConfig');
const { decrypt } = require('../data/functions');
const moment = require('moment-timezone');

function generarNumeroAleatorio(min) {
  const random = Math.random() * (600 - min) + min;
  return parseFloat(random.toFixed(2));
}

const consultGerente = async () => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_EMP,
              A.NOMBRE_EMP
        FROM EMPLEADO A
            LEFT JOIN PUESTO B ON A.ID_PUE = B.ID_PUE 
        WHERE B.ID_ARE = 4
        AND A.ACTIVO_EMP = 'SI'`
    );

    if (result.rows.length === 0) {
        return [];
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

const realizarCotizacion = async (id, proveedores, detalleSolcitud) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    const validarExiste = await connection.execute(
      `SELECT * FROM COTIZACION WHERE ID_SOLC = :id`, [id]
    );

    if (validarExiste.rows.length > 0) {
      return 2;
    }

    let esVerdadero = false;
    for (const cot of proveedores) {
      const idProv = cot.id;

      const correlativoCot = await connection.execute(
        `SELECT CASE WHEN MAX(ID_COT)+1 IS NULL THEN 1 ELSE MAX(ID_COT)+1 END CORRELATIVO FROM COTIZACION`
      );
      const idCot = correlativoCot.rows[0][0];
    
      await connection.execute(
        `INSERT INTO COTIZACION VALUES(:idCot, :idProv, :id, 1, :fechaActual)`,
        { idCot, idProv, id, fechaActual }
      );

      for (const dcot of detalleSolcitud) {
        const idProd = dcot.id;
        const cantidad = dcot.cantidad;
        const precioUnitario = generarNumeroAleatorio(21.12);
        const total = cantidad * precioUnitario;

        const correlativoDcot = await connection.execute(
          `SELECT CASE WHEN MAX(ID_DCOT)+1 IS NULL THEN 1 ELSE MAX(ID_DCOT)+1 END CORRELATIVO FROM DETALLE_COTIZACION`
        );
        const idDcot = correlativoDcot.rows[0][0];

        await connection.execute(
          `INSERT INTO DETALLE_COTIZACION VALUES(:idDcot, :idCot, :idProd, :precioUnitario, :cantidad, :total)`,
          { idDcot, idCot, idProd, precioUnitario, cantidad, total }
        );
      }
      esVerdadero = true;
    }

    if ( esVerdadero === true ) {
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

const validarExistenciaCotizacion = async (id) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const validarExiste = await connection.execute(
      `SELECT * FROM COTIZACION WHERE ID_SOLC = :id`, [id]
    );

    if (validarExiste.rows.length > 0) {
      return 1;
    }else{
      return 2;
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

const enviarCotizacion = async (id, comentarioEncrypt, gerenteFinanciero, estatus, auxiliarCompra) => {
  let connection;

  comentarioEncrypt = decrypt(comentarioEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    const correlativo = await connection.execute(
      `SELECT CASE WHEN MAX(ID_LOG)+1 IS NULL THEN 1 ELSE MAX(ID_LOG)+1 END CORRELATIVO FROM LOG_PROCESO_SOLICITUD`
    );
    const idLog = correlativo.rows[0][0];

    await connection.execute(
      `INSERT INTO LOG_PROCESO_SOLICITUD VALUES(:idLog, :id, :auxiliarCompra, :estatus, 'COTIZACION', :comentarioEncrypt, :fechaActual)`,
      { idLog, id, auxiliarCompra, estatus, comentarioEncrypt, fechaActual }
    );

    const result = await connection.execute(
      `UPDATE SOLICITUD_COMPRA SET ID_ESSOL = 4, GERENTE_FINANCIERO = :gerenteFinanciero WHERE ID_SOLC = :id`,
      { gerenteFinanciero, id }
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

const selectProvCotizacion = async (id) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_PROV,
              B.NOMBRE_PROV
        FROM COTIZACION A
            LEFT JOIN PROVEEDOR B ON A.ID_PROV = B.ID_PROV
        WHERE ID_SOLC = :id`,
        { id }
    );

    if (result.rows.length === 0) {
        return [];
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

const datoCotizacionDetalle = async (id, proveedor) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    
    const correlativo = await connection.execute(
      `SELECT ID_COT FROM COTIZACION WHERE ID_PROV = :proveedor AND ID_SOLC= :id`,
      { proveedor, id }
    );
    const idCot = correlativo.rows[0][0];

    const result = await connection.execute(
      `SELECT B.NOMBRE_PROD,
              A.PRECIO_DCOT,
              A.CANTIDAD_DCOT,
              A.TOTAL_DCOT
        FROM DETALLE_COTIZACION A
            LEFT JOIN PRODUCTO B ON A.ID_PROD = B.ID_PROD
        WHERE A.ID_COT = :idCot`,
      [idCot]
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

const enviarProveedor = async (id, idProv, estatus, gerente) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    const correlativo = await connection.execute(
      `SELECT CASE WHEN MAX(ID_LOG)+1 IS NULL THEN 1 ELSE MAX(ID_LOG)+1 END CORRELATIVO FROM LOG_PROCESO_SOLICITUD`
    );
    const idLog = correlativo.rows[0][0];

    await connection.execute(
      `INSERT INTO LOG_PROCESO_SOLICITUD VALUES(:idLog, :id, :gerente, :estatus, 'AUTORIZACION FINANCIERA', 'Proveedor selecciona por mejor cotizacion.', :fechaActual)`,
      { idLog, id, gerente, estatus, fechaActual }
    );

    await connection.execute(
      `UPDATE SOLICITUD_COMPRA SET ID_ESSOL = 5, ID_PROV = :idProv WHERE ID_SOLC = :id`,
      { idProv, id }
    );

    const result = await connection.execute(
      `UPDATE COTIZACION
              SET ID_ESCO = CASE 
                              WHEN ID_PROV = :idProv AND ID_SOLC = :id THEN 2
                              WHEN ID_SOLC = :id THEN 3
                            END
       WHERE ID_SOLC = :id`,
      { idProv, id }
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

module.exports = { realizarCotizacion, consultGerente, validarExistenciaCotizacion, enviarCotizacion, selectProvCotizacion, datoCotizacionDetalle, enviarProveedor };
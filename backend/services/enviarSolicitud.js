const { getPool } = require('../config/dbConfig');
const { decrypt } = require('../data/functions');
const moment = require('moment-timezone');

const solicitudCompra = async (comentarioEncrypt, data, dataUser, jefeInmediato) => {
  let connection;

  comentarioEncrypt = decrypt(comentarioEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");
    const noSolicitud = moment().tz("America/Guatemala").format("YYYYMMDDHHmmss");

    const correlativo = await connection.execute(
      `SELECT CASE WHEN MAX(ID_SOLC)+1 IS NULL THEN 1 ELSE MAX(ID_SOLC)+1 END CORRELATIVO FROM SOLICITUD_COMPRA`
    );
    const idSolc = correlativo.rows[0][0];

    const result = await connection.execute(
      `INSERT INTO SOLICITUD_COMPRA VALUES(:idSolc, :dataUser, :jefeInmediato, null, null, 1, null, :noSolicitud, :fechaActual, :comentarioEncrypt)`,
      {
        idSolc,
        dataUser,
        jefeInmediato,
        noSolicitud,
        fechaActual,
        comentarioEncrypt
      }
    );

    if (result.rowsAffected > 0) {

      const correlativoSolDe = await connection.execute(
        `SELECT ID_SOLC FROM SOLICITUD_COMPRA WHERE NO_SOLC = :noSolicitud`,
        { noSolicitud }
      );
      const idSolcDe = correlativoSolDe.rows[0][0];

      for (const item of data) {
        const idProd = item.id;
        const cantidad = item.cantidad;
        const correlativoDe = await connection.execute(
          `SELECT CASE WHEN MAX(ID_DCOM)+1 IS NULL THEN 1 ELSE MAX(ID_DCOM)+1 END CORRELATIVO FROM DETALLE_SOLICITUD_COMPRA`
        );
        const idCom = correlativoDe.rows[0][0];
      
        await connection.execute(
          `INSERT INTO DETALLE_SOLICITUD_COMPRA VALUES(:idCom, :idSolcDe, :idProd, :cantidad)`,
          {
            idCom,
            idSolcDe,
            idProd,
            cantidad
          }
        );
      }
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

const datoPrincipal = async (id) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT B.NOMBRE_EMP SOLICITANTE,
              C.NOMBRE_EMP JEFE_INMEDIATO,
              D.NOMBRE_ESSOL,
              A.NO_SOLC,
              A.FECHA_SOLC,
              A.DESCRIPCION_SOLC,
              E.NOMBRE_EMP AUXILIAR_COMPRA,
              F.NOMBRE_EMP GERENTE_FINANCIERO,
              A.ID_PROV,
              G.NOMBRE_PROV
        FROM SOLICITUD_COMPRA A
            LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
            LEFT JOIN EMPLEADO C ON A.JEFE_INMEDIATO = C.ID_EMP
            LEFT JOIN ESTATUS_SOLICITUD D ON A.ID_ESSOL = D.ID_ESSOL
            LEFT JOIN EMPLEADO E ON A.AUXILIAR_COMPRA = E.ID_EMP
            LEFT JOIN EMPLEADO F ON A.GERENTE_FINANCIERO = F.ID_EMP
            LEFT JOIN PROVEEDOR G ON A.ID_PROV = G.ID_PROV
        WHERE ID_SOLC = :id`,
      [id]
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

const datoDetalle = async (id) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_PROD,
              B.NOMBRE_PROD,
              A.CANTIDAD_COM
        FROM DETALLE_SOLICITUD_COMPRA A
            LEFT JOIN PRODUCTO B ON A.ID_PROD = B.ID_PROD
        WHERE ID_SOLC = :id`,
      [id]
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

const rechazarSolicitud = async (id, comentarioEncrypt, jefeInmediato, estatus) => {
  let connection;

  comentarioEncrypt = decrypt(comentarioEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    const result = await connection.execute(
      `UPDATE SOLICITUD_COMPRA SET ID_ESSOL = 2 WHERE ID_SOLC = :id`,
      { id }
    );

    const correlativo = await connection.execute(
      `SELECT CASE WHEN MAX(ID_LOG)+1 IS NULL THEN 1 ELSE MAX(ID_LOG)+1 END CORRELATIVO FROM LOG_PROCESO_SOLICITUD`
    );
    const idLog = correlativo.rows[0][0];

    const resultLog = await connection.execute(
      `INSERT INTO LOG_PROCESO_SOLICITUD VALUES(:idLog, :id, :jefeInmediato, :estatus, 'RECHAZADO', :comentarioEncrypt, :fechaActual)`,
      {
        idLog,
        id,
        jefeInmediato,
        estatus,
        comentarioEncrypt,
        fechaActual
      }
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

const autorizarSolicitud = async (id, comentarioEncrypt, jefeInmediato, estatus, detalleSolcitud, auxiliar) => {
  let connection;

  comentarioEncrypt = decrypt(comentarioEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();
    const fechaActual = moment().tz("America/Guatemala").format("YYYY-MM-DD");

    await connection.execute(
      `DELETE FROM DETALLE_SOLICITUD_COMPRA WHERE ID_SOLC = :id`,
      { id }
    );

    for (const item of detalleSolcitud) {
      const idProd = item.id;
      const cantidad = item.cantidad;
      const correlativoDe = await connection.execute(
        `SELECT CASE WHEN MAX(ID_DCOM)+1 IS NULL THEN 1 ELSE MAX(ID_DCOM)+1 END CORRELATIVO FROM DETALLE_SOLICITUD_COMPRA`
      );
      const idCom = correlativoDe.rows[0][0];
    
      await connection.execute(
        `INSERT INTO DETALLE_SOLICITUD_COMPRA VALUES(:idCom, :id, :idProd, :cantidad)`,
        { idCom, id, idProd, cantidad }
      );
    }

    const correlativo = await connection.execute(
      `SELECT CASE WHEN MAX(ID_LOG)+1 IS NULL THEN 1 ELSE MAX(ID_LOG)+1 END CORRELATIVO FROM LOG_PROCESO_SOLICITUD`
    );
    const idLog = correlativo.rows[0][0];

    await connection.execute(
      `INSERT INTO LOG_PROCESO_SOLICITUD VALUES(:idLog, :id, :jefeInmediato, :estatus, 'AUTORIZACION INMEDIATA', :comentarioEncrypt, :fechaActual)`,
      { idLog, id, jefeInmediato, estatus, comentarioEncrypt, fechaActual }
    );

    const result = await connection.execute(
      `UPDATE SOLICITUD_COMPRA SET ID_ESSOL = 3, AUXILIAR_COMPRA = :auxiliar WHERE ID_SOLC = :id`,
      { auxiliar, id }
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

const consultAuxiliar = async () => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_EMP,
              A.NOMBRE_EMP
        FROM EMPLEADO A
            LEFT JOIN PUESTO B ON A.ID_PUE = B.ID_PUE 
        WHERE B.ID_ARE = 2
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

module.exports = { solicitudCompra, datoPrincipal, datoDetalle, rechazarSolicitud, autorizarSolicitud, consultAuxiliar };
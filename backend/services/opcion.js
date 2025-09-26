const { getPool } = require('../config/dbConfig');
const { decrypt } = require('../data/functions');

const consultOpcion = async () => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT ID_OPSC,
              MODULO_OPSC,
              CASE
                    WHEN MODULO_OPSC = 1 THEN 'DASHBOARD'
                    WHEN MODULO_OPSC = 2 THEN 'PROCESO'
                    WHEN MODULO_OPSC = 3 THEN 'MANTENIMIENTO'
                    ELSE 'REPORTE'
              END OPCION,
              NOMBRE_OPSC,
              RUTA_OPSC,
              DESCRIPCION_OPSC,
              ACTIVO_OPSC
        FROM OPCION_SC
        ORDER BY ID_OPSC`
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

const saveOpcion = async (modulo, opcionEncrypt, rutaEncrypt, descripcionEncrypt) => {
  let connection;

  opcionEncrypt = decrypt(opcionEncrypt);
  rutaEncrypt = decrypt(rutaEncrypt);
  descripcionEncrypt = decrypt(descripcionEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const validarExiste = await connection.execute(
      `SELECT * FROM OPCION_SC WHERE NOMBRE_OPSC = :opcionEncrypt`,
      [opcionEncrypt]
    );

    if (validarExiste.rows.length > 0) {
      return 2;
    }

    const correlativo = await connection.execute(
      `SELECT CASE WHEN MAX(ID_OPSC)+1 IS NULL THEN 1 ELSE MAX(ID_OPSC)+1 END CORRELATIVO FROM OPCION_SC`
    );
    const idOpsc = correlativo.rows[0][0];

    const result = await connection.execute(
      `INSERT INTO OPCION_SC VALUES(:idOpsc, :modulo, :opcionEncrypt, :rutaEncrypt, :descripcionEncrypt, 'SI')`,
      [idOpsc, modulo, opcionEncrypt, rutaEncrypt, descripcionEncrypt]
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

const editOpcion = async (id, modulo, opcionEncrypt, rutaEncrypt, descripcionEncrypt) => {
  let connection;

  opcionEncrypt = decrypt(opcionEncrypt);
  rutaEncrypt = decrypt(rutaEncrypt);
  descripcionEncrypt = decrypt(descripcionEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `UPDATE OPCION_SC SET MODULO_OPSC = :modulo,
                           NOMBRE_OPSC = :opcionEncrypt,
                           RUTA_OPSC = :rutaEncrypt,
                           DESCRIPCION_OPSC = :descripcionEncrypt
       WHERE ID_OPSC = :id`,
      [modulo, opcionEncrypt, rutaEncrypt, descripcionEncrypt, id]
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

const deleteOpcion = async (id) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `UPDATE OPCION_SC SET ACTIVO_OPSC = (CASE WHEN ACTIVO_OPSC = 'SI' THEN 'NO' ELSE 'SI' END) WHERE ID_OPSC = :id`,
      [id]
    );

    if (result.rowsAffected > 0) {
      await connection.commit();
      return true;
    } else {
      await connection.rollback();
      return false;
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

module.exports = { consultOpcion, saveOpcion, editOpcion, deleteOpcion };
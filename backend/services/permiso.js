const { getPool } = require('../config/dbConfig');

const consultArea = async () => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT * FROM AREA WHERE ACTIVO_ARE = 'SI' ORDER BY ID_ARE`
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

const consultModal = async (id) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT DISTINCT A.*
      FROM OPCION_SC A
          LEFT JOIN PERMISO B ON B.ID_OPSC = A.ID_OPSC
          LEFT JOIN AREA C ON B.ID_ARE = C.ID_ARE
          LEFT JOIN PUESTO D ON C.ID_ARE = D.ID_ARE
          LEFT JOIN EMPLEADO E ON D.ID_PUE = E.ID_PUE
          LEFT JOIN USUARIO F ON E.ID_EMP = F.ID_EMP
      WHERE C.ID_ARE = :id
        ORDER BY A.ID_OPSC`,
      [id]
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

const consultSelect = async (id) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.*
        FROM OPCION_SC A
        WHERE A.ID_OPSC NOT IN (
            SELECT A.ID_OPSC
            FROM OPCION_SC A
                LEFT JOIN PERMISO B ON B.ID_OPSC = A.ID_OPSC
                LEFT JOIN AREA C ON B.ID_ARE = C.ID_ARE
                LEFT JOIN PUESTO D ON C.ID_ARE = D.ID_ARE
                LEFT JOIN EMPLEADO E ON D.ID_PUE = E.ID_PUE
                LEFT JOIN USUARIO F ON E.ID_EMP = F.ID_EMP
            WHERE C.ID_ARE = :id
        )`,
      [id]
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

const deletePermiso = async (idArea, idOpcion) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `DELETE FROM PERMISO WHERE ID_ARE = :idArea AND ID_OPSC = :idOpcion`,
      [idArea, idOpcion]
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

const savePermiso = async (idArea, idOpcion) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `INSERT INTO PERMISO VALUES(:idArea, :idOpcion)`,
      [idArea, idOpcion]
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

module.exports = { consultArea, consultModal, consultSelect, deletePermiso, savePermiso };
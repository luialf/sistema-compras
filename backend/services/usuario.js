const { getPool } = require('../config/dbConfig');
const { decrypt } = require('../data/functions');

const consultUsuario = async () => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_USR,
              B.NOMBRE_EMP,
              A.USUARIO_USR,
              A.PASSWORD_USR
        FROM USUARIO A 
            LEFT JOIN EMPLEADO B ON A.ID_EMP = B.ID_EMP
        WHERE A.ACTIVO_USR = 'SI'`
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

const consultEmpleadoSelect = async () => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT * 
        FROM EMPLEADO 
        WHERE ACTIVO_EMP = 'SI'
            AND ID_EMP NOT IN(SELECT ID_EMP
                              FROM USUARIO
                              WHERE ACTIVO_USR = 'SI')`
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

const saveUsuario = async (empleado, usuarioEncrypt, contraseniaEncrypt) => {
  let connection;

  usuarioEncrypt = decrypt(usuarioEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const correlativo = await connection.execute(
      `SELECT CASE WHEN MAX(ID_USR)+1 IS NULL THEN 1 ELSE MAX(ID_USR)+1 END CORRELATIVO FROM USUARIO`
    );
    const idUser = correlativo.rows[0][0];

    const result = await connection.execute(
      `INSERT INTO USUARIO VALUES(:idUser, :empleado, :usuarioEncrypt, :contraseniaEncrypt, 'SI')`,
      [idUser, empleado, usuarioEncrypt, contraseniaEncrypt]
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

const deleteUsuario = async (id) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `UPDATE USUARIO SET ACTIVO_USR = 'NO' WHERE ID_USR = :id`,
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

const resetUsuario = async (id, userEncrypt) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `UPDATE USUARIO SET PASSWORD_USR = :userEncrypt WHERE ID_USR = :id`,
      [userEncrypt, id]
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

module.exports = { consultUsuario, consultEmpleadoSelect, saveUsuario, deleteUsuario, resetUsuario };
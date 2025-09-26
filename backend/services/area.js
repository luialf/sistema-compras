const { getPool } = require('../config/dbConfig');
const { decrypt } = require('../data/functions');

const consultArea = async () => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT * 
          FROM AREA 
       WHERE ACTIVO_ARE = 'SI' 
          ORDER BY ID_ARE`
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

const saveArea = async (areaEncrypt) => {
  let connection;

  areaEncrypt = decrypt(areaEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const validarExiste = await connection.execute(
      `SELECT * FROM AREA WHERE NOMBRE_ARE = :areaEncrypt`,
      [areaEncrypt]
    );

    if (validarExiste.rows.length > 0) {
      return 2;
    }

    const correlativo = await connection.execute(
      `SELECT CASE WHEN MAX(ID_ARE)+1 IS NULL THEN 1 ELSE MAX(ID_ARE)+1 END CORRELATIVO FROM AREA`
    );
    const idAre = correlativo.rows[0][0];

    const result = await connection.execute(
      `INSERT INTO AREA VALUES(:idAre, :areaEncrypt, 'SI')`,
      [idAre, areaEncrypt]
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

const editArea = async (id, areaEncrypt) => {
  let connection;

  areaEncrypt = decrypt(areaEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `UPDATE AREA SET NOMBRE_ARE = :areaEncrypt
       WHERE ID_ARE = :id`,
      [areaEncrypt, id]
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

const deleteArea = async (id) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `UPDATE AREA SET ACTIVO_ARE = 'NO'
       WHERE ID_ARE = :id`,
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

module.exports = { consultArea, saveArea, editArea, deleteArea };
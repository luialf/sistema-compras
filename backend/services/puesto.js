const { getPool } = require('../config/dbConfig');
const { decrypt } = require('../data/functions');

const consultPuesto = async () => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_PUE,
              A.ID_ARE,
              B.NOMBRE_ARE,
              A.NOMBRE_PUE
        FROM PUESTO A
            LEFT JOIN AREA B ON A.ID_ARE = B.ID_ARE
        WHERE A.ACTIVO_PUE = 'SI'
            ORDER BY A.ID_PUE`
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

const consultAreaSelect = async () => {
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

const savePuesto = async (area, puestoEncrypt) => {
  let connection;

  puestoEncrypt = decrypt(puestoEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const validarExiste = await connection.execute(
      `SELECT * FROM PUESTO WHERE NOMBRE_PUE = :puestoEncrypt`,
      [puestoEncrypt]
    );

    if (validarExiste.rows.length > 0) {
      return 2;
    }

    const correlativo = await connection.execute(
      `SELECT CASE WHEN MAX(ID_PUE)+1 IS NULL THEN 1 ELSE MAX(ID_PUE)+1 END CORRELATIVO FROM PUESTO`
    );
    const idPue = correlativo.rows[0][0];

    const result = await connection.execute(
      `INSERT INTO PUESTO VALUES(:idPue, :area, :puestoEncrypt, 'SI')`,
      [idPue, area, puestoEncrypt]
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

const editPuesto = async (id, area, puestoEncrypt) => {
  let connection;

  puestoEncrypt = decrypt(puestoEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `UPDATE PUESTO SET ID_ARE = :puesto,
                         NOMBRE_PUE = :puestoEncrypt
       WHERE ID_PUE = :id`,
      [area, puestoEncrypt, id]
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

const deletePuesto = async (id) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `UPDATE PUESTO SET ACTIVO_PUE = 'NO'
       WHERE ID_PUE = :id`,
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

module.exports = { consultPuesto, consultAreaSelect, savePuesto, editPuesto, deletePuesto };
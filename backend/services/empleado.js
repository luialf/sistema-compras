const { getPool } = require('../config/dbConfig');
const { decrypt } = require('../data/functions');

const consultEmpleado = async () => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_EMP,
              A.ID_PUE,
              B.NOMBRE_PUE,
              A.NOMBRE_EMP,
              A.DIRECCION_EMP,
              A.TELEFONO_EMP,
              A.JEFE_INMEDIATO,
              A.EMAIL
        FROM EMPLEADO A
            LEFT JOIN PUESTO B ON A.ID_PUE = B.ID_PUE
        WHERE A.ACTIVO_EMP = 'SI'
          ORDER BY ID_EMP`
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

const consultPuestoSelect = async () => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT *
        FROM PUESTO
       WHERE ACTIVO_PUE = 'SI'`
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

const saveEmpleado = async (puesto, empleadoEncrypt, telefono, direccionEncrypt, jefeInmediato, email) => {
  let connection;

  empleadoEncrypt = decrypt(empleadoEncrypt);
  direccionEncrypt = decrypt(direccionEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const validarExiste = await connection.execute(
      `SELECT * FROM EMPLEADO WHERE NOMBRE_EMP = :empleadoEncrypt AND ACTIVO_EMP = 'SI'`,
      [empleadoEncrypt]
    );

    if (validarExiste.rows.length > 0) {
      return 2;
    }

    const correlativo = await connection.execute(
      `SELECT CASE WHEN MAX(ID_EMP)+1 IS NULL THEN 1 ELSE MAX(ID_EMP)+1 END CORRELATIVO FROM EMPLEADO`
    );
    const idEmp = correlativo.rows[0][0];

    const result = await connection.execute(
      `INSERT INTO EMPLEADO VALUES(:idEmp, :puesto, :empleadoEncrypt, :direccionEncrypt, :telefono, 'SI', :jefeInmediato, :email)`,
      [idEmp, puesto, empleadoEncrypt, direccionEncrypt, telefono, jefeInmediato, email]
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

const editEmpleado = async (id, puesto, empleadoEncrypt, telefono, direccionEncrypt, jefeInmediato, email) => {
  let connection;

  empleadoEncrypt = decrypt(empleadoEncrypt);
  direccionEncrypt = decrypt(direccionEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `UPDATE EMPLEADO SET ID_PUE = :puesto,
                           NOMBRE_EMP = :empleadoEncrypt,
                           DIRECCION_EMP = :direccionEncrypt,
                           TELEFONO_EMP = :telefono,
                           JEFE_INMEDIATO = :jefeInmediato,
                           EMAIL = :email
       WHERE ID_EMP = :id`,
      [puesto, empleadoEncrypt, direccionEncrypt, telefono, jefeInmediato, email, id]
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

const deleteEmpleado = async (id) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `UPDATE EMPLEADO SET ACTIVO_EMP = 'NO'
       WHERE ID_EMP = :id`,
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

module.exports = { consultEmpleado, consultPuestoSelect, saveEmpleado, editEmpleado, deleteEmpleado };
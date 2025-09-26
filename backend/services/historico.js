const { getPool } = require('../config/dbConfig');

const obtenerMisSolicitudes = async (idEmp) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_SOLC,
              A.NO_SOLC,
              B.NOMBRE_EMP SOLICITANTE,
              C.NOMBRE_EMP JEFE_INMEDIATO,
              D.NOMBRE_ESSOL ESTATUS,
              A.FECHA_SOLC
        FROM SOLICITUD_COMPRA A
            LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
            LEFT JOIN EMPLEADO C ON A.JEFE_INMEDIATO = C.ID_EMP
            LEFT JOIN ESTATUS_SOLICITUD D ON A.ID_ESSOL = D.ID_ESSOL
        WHERE A.SOLICITANTE = :idEmp
        ORDER BY A.ID_SOLC`,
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

const comentariosPorSolicitud = async (idSolc) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT PERSONA_ACCIONO,
              ESTATUS_ULTIMO,
              ESTATUS_ACTUAL,
              MOTIVO
        FROM LOG_PROCESO_SOLICITUD
        WHERE ID_SOLC =  :idSolc
          ORDER BY ID_LOG`,
      [idSolc]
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

const obtenerSolicitudesJefeIn = async (idEmp) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_SOLC,
              A.NO_SOLC,
              B.NOMBRE_EMP SOLICITANTE,
              A.FECHA_SOLC,
              A.ID_PROV
        FROM SOLICITUD_COMPRA A
            LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
            LEFT JOIN EMPLEADO C ON A.JEFE_INMEDIATO = C.ID_EMP
        WHERE A.JEFE_INMEDIATO = :idEmp
          AND A.ID_ESSOL = 7
        ORDER BY A.ID_SOLC`,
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

module.exports = { obtenerMisSolicitudes, comentariosPorSolicitud, obtenerSolicitudesJefeIn };
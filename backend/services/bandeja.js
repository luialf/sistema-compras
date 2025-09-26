const { getPool } = require('../config/dbConfig');

const consultSmsBandejaJefeInmediato = async (idEmp, idPue) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT COUNT(*)
        FROM SOLICITUD_COMPRA A
            LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
            LEFT JOIN EMPLEADO D ON A.JEFE_INMEDIATO = D.ID_EMP
            LEFT JOIN ESTATUS_SOLICITUD C ON A.ID_ESSOL = C.ID_ESSOL
        WHERE D.ID_PUE = :idPue
            AND D.ID_EMP = :idEmp
            AND A.ID_ESSOL = 1
            AND A.ID_ESSOL NOT IN (2, 7)`,
      [idPue, idEmp]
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

const consultSmsBandejaAuxiliar = async (idEmp, idPue) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT COUNT(*)
        FROM SOLICITUD_COMPRA A
            LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
            LEFT JOIN EMPLEADO D ON A.AUXILIAR_COMPRA = D.ID_EMP
            LEFT JOIN ESTATUS_SOLICITUD C ON A.ID_ESSOL = C.ID_ESSOL
        WHERE D.ID_PUE = :idPue
            AND D.ID_EMP = :idEmp
            AND A.ID_ESSOL IN (3, 5)
            AND A.ID_ESSOL NOT IN (2, 7)`,
      [idPue, idEmp]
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

const consultSmsBandejaGerente = async (idEmp, idPue) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT COUNT(*)
        FROM SOLICITUD_COMPRA A
            LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
            LEFT JOIN EMPLEADO D ON A.GERENTE_FINANCIERO = D.ID_EMP
            LEFT JOIN ESTATUS_SOLICITUD C ON A.ID_ESSOL = C.ID_ESSOL
        WHERE D.ID_PUE = :idPue
            AND D.ID_EMP = :idEmp
            AND A.ID_ESSOL = 4
            AND A.ID_ESSOL NOT IN (2, 7)`,
      [idPue, idEmp]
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

const consultBandejaAuxiliar = async (idEmp, idPue) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_SOLC,
              B.NOMBRE_EMP SOLICITANTE,
              D.NOMBRE_EMP JEFE_INMEDIATO,
              C.NOMBRE_ESSOL ESTATUS,
              A.NO_SOLC,
              A.FECHA_SOLC
        FROM SOLICITUD_COMPRA A
            LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
            LEFT JOIN EMPLEADO D ON A.AUXILIAR_COMPRA = D.ID_EMP
            LEFT JOIN ESTATUS_SOLICITUD C ON A.ID_ESSOL = C.ID_ESSOL
        WHERE D.ID_PUE = :idPue
            AND D.ID_EMP = :idEmp
            AND A.ID_ESSOL IN (3, 5)
            AND A.ID_ESSOL NOT IN (2, 7)`,
      [idPue, idEmp]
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

const consultBandejaJefeInmediato = async (idEmp, idPue) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_SOLC,
              B.NOMBRE_EMP SOLICITANTE,
              D.NOMBRE_EMP JEFE_INMEDIATO,
              C.NOMBRE_ESSOL ESTATUS,
              A.NO_SOLC,
              A.FECHA_SOLC
        FROM SOLICITUD_COMPRA A
            LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
            LEFT JOIN EMPLEADO D ON A.JEFE_INMEDIATO = D.ID_EMP
            LEFT JOIN ESTATUS_SOLICITUD C ON A.ID_ESSOL = C.ID_ESSOL
        WHERE D.ID_PUE = :idPue
            AND D.ID_EMP = :idEmp
            AND A.ID_ESSOL = 1
            AND A.ID_ESSOL NOT IN (2, 7)`,
      [idPue, idEmp]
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

const consultBandejaGerente = async (idEmp, idPue) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_SOLC,
              B.NOMBRE_EMP SOLICITANTE,
              D.NOMBRE_EMP JEFE_INMEDIATO,
              C.NOMBRE_ESSOL ESTATUS,
              A.NO_SOLC,
              A.FECHA_SOLC
        FROM SOLICITUD_COMPRA A
            LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
            LEFT JOIN EMPLEADO D ON A.GERENTE_FINANCIERO = D.ID_EMP
            LEFT JOIN ESTATUS_SOLICITUD C ON A.ID_ESSOL = C.ID_ESSOL
        WHERE D.ID_PUE = :idPue
            AND D.ID_EMP = :idEmp
            AND A.ID_ESSOL = 4
            AND A.ID_ESSOL NOT IN (2, 7)`,
      [idPue, idEmp]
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

module.exports = { consultSmsBandejaJefeInmediato, consultSmsBandejaAuxiliar, consultSmsBandejaGerente, consultBandejaJefeInmediato, consultBandejaAuxiliar, consultBandejaGerente  };
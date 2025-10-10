// backend/services/bandeja.js
const { getPool } = require('../config/dbConfig');

/** Bandeja del GERENTE FINANCIERO (compatibilidad) */
const bandejaGerente = async (idEmp) => {
  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();

    const sql = `
      SELECT
          s.ID_SOLC,
          sol.NOMBRE_EMP                              AS SOLICITANTE,
          ger.NOMBRE_EMP                              AS PERSONA_CARGO,
          es.NOMBRE_ESSOL                             AS ESTATUS,
          s.NO_SOLC,
          TO_CHAR(s.FECHA_SOLC, 'YYYY-MM-DD HH24:MI') AS FECHA_SOLC
      FROM SOLICITUD_COMPRA s
      JOIN EMPLEADO sol      ON sol.ID_EMP = s.SOLICITANTE
      LEFT JOIN EMPLEADO ger ON ger.ID_EMP = s.GERENTE_FINANCIERO
      JOIN ESTATUS_SOLICITUD es ON es.ID_ESSOL = s.ID_ESSOL
      WHERE s.GERENTE_FINANCIERO = :idEmp
        AND (
              s.ID_ESSOL IN (1,4,9,12)
           OR UPPER(es.NOMBRE_ESSOL) IN ('CREADA','EN_COTIZACION','EN COTIZACION')
        )
      ORDER BY s.FECHA_SOLC DESC, s.ID_SOLC DESC
    `;

    const rs = await cn.execute(sql, { idEmp });
    const rows = rs.rows || [];
    console.log('[bandejaGerente] idEmp=', idEmp, 'rows=', rows.length);
    return rows;
  } catch (err) {
    console.error('bandejaGerente =>', err.message);
    return [];
  } finally {
    if (cn) await cn.close();
  }
};

/** Bandeja por RESPONSABLE (Jefe ó Gerente) */
const bandejaPorResponsable = async (idEmp) => {
  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();

    const sql = `
      SELECT
        s.ID_SOLC,
        sol.NOMBRE_EMP                              AS SOLICITANTE,
        NVL(ger.NOMBRE_EMP, je.NOMBRE_EMP)          AS PERSONA_CARGO,
        es.NOMBRE_ESSOL                             AS ESTATUS,
        s.NO_SOLC,
        TO_CHAR(s.FECHA_SOLC, 'YYYY-MM-DD HH24:MI') AS FECHA_SOLC
      FROM SOLICITUD_COMPRA s
      JOIN EMPLEADO sol ON sol.ID_EMP = s.SOLICITANTE
      LEFT JOIN EMPLEADO je  ON je.ID_EMP  = s.JEFE_INMEDIATO
      LEFT JOIN EMPLEADO ger ON ger.ID_EMP = s.GERENTE_FINANCIERO
      JOIN ESTATUS_SOLICITUD es ON es.ID_ESSOL = s.ID_ESSOL
      WHERE
            (s.JEFE_INMEDIATO = :idEmp
             AND ( s.ID_ESSOL IN (1,9)
                   OR UPPER(es.NOMBRE_ESSOL) IN ('CREADA') ))
         OR (s.GERENTE_FINANCIERO = :idEmp
             AND ( s.ID_ESSOL IN (4,12)
                   OR UPPER(es.NOMBRE_ESSOL) IN ('EN_COTIZACION','EN COTIZACION') ))
      ORDER BY s.FECHA_SOLC DESC, s.ID_SOLC DESC
    `;

    const rs = await cn.execute(sql, { idEmp });
    const rows = rs.rows || [];
    console.log('[bandejaPorResponsable] idEmp=', idEmp, 'rows=', rows.length);
    return rows;
  } catch (err) {
    console.error('bandejaPorResponsable =>', err.message);
    return [];
  } finally {
    if (cn) await cn.close();
  }
};

module.exports = {
  bandejaGerente,
  bandejaPorResponsable,
};

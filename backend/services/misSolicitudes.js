// backend/services/misSolicitudes.js
const { getPool } = require('../config/dbConfig');

/**
 * Lista las solicitudes del usuario (por ID_USR).
 * Filtros opcionales: estado (texto en ESTATUS_SOLICITUD), desde/hasta (YYYY-MM-DD).
 */
async function misSolicitudes(idUsr, { estado, desde, hasta } = {}) {
  if (!Number.isFinite(Number(idUsr))) {
    throw new Error('idUsr inválido');
  }

  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();

    // Obtener ID_EMP a partir del ID_USR
    const rEmp = await cn.execute(
      `SELECT ID_EMP FROM USUARIO WHERE ID_USR = :idUsr`,
      { idUsr: Number(idUsr) }
    );
    const idEmp = rEmp.rows?.[0]?.[0];
    if (!idEmp) return [];

    // Filtros
    const binds = { idEmp };
    let filtro = ` WHERE sc.SOLICITANTE = :idEmp `;

    if (estado) {
      filtro += ` AND es.NOMBRE_ESSOL = :estado `;
      binds.estado = String(estado);
    }
    if (desde) {
      filtro += ` AND TRUNC(sc.FECHA_SOLC) >= TRUNC(:desde) `;
      binds.desde = new Date(desde);
    }
    if (hasta) {
      filtro += ` AND TRUNC(sc.FECHA_SOLC) <= TRUNC(:hasta) `;
      binds.hasta = new Date(hasta);
    }

    const sql = `
      SELECT
        sc.ID_SOLC,
        sc.NO_SOLC,
        TO_CHAR(sc.FECHA_SOLC,'YYYY-MM-DD HH24:MI')   AS FECHA_SOLC,
        es.NOMBRE_ESSOL                                 AS ESTADO,
        NVL(p.NOMBRE_PROV,'')                           AS PROVEEDOR,
        (SELECT TO_CHAR(MAX(l.FECHA_LOG),'YYYY-MM-DD HH24:MI')
           FROM LOG_PROCESO_SOLICITUD l
          WHERE l.ID_SOLC = sc.ID_SOLC)                AS ULT_MOV
      FROM SOLICITUD_COMPRA sc
      JOIN ESTATUS_SOLICITUD es ON es.ID_ESSOL = sc.ID_ESSOL
      LEFT JOIN PROVEEDOR p     ON p.ID_PROV  = sc.ID_PROV
      ${filtro}
      ORDER BY sc.FECHA_SOLC DESC
    `;
    const r = await cn.execute(sql, binds);
    return r.rows.map(x => ({
      id: x[0], no: x[1], fecha: x[2], estado: x[3], proveedor: x[4], ultima: x[5]
    }));
  } finally {
    if (cn) await cn.close();
  }
}

/** Timeline de una solicitud (lista de logs). */
async function timelineSolicitud(idSolc) {
  if (!Number.isFinite(Number(idSolc))) {
    throw new Error('idSolc inválido');
  }

  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();
    const r = await cn.execute(
      `SELECT TO_CHAR(FECHA_LOG,'YYYY-MM-DD HH24:MI'), NVL(COMENTARIO,'')
         FROM LOG_PROCESO_SOLICITUD
        WHERE ID_SOLC = :id
        ORDER BY FECHA_LOG ASC`,
      { id: Number(idSolc) }
    );
    return r.rows.map(x => ({ fecha: x[0], comentario: x[1] }));
  } finally {
    if (cn) await cn.close();
  }
}

module.exports = { misSolicitudes, timelineSolicitud };

// backend/services/enviarSolicitud.js
const oracledb = require('oracledb');
const { getPool } = require('../config/dbConfig');
const { decrypt } = require('../data/functions');

/**
 * Crea una solicitud de compra + su detalle y la dirige al gerente (EN_COTIZACION).
 * - comentarioEncrypt: texto AES -> se descifra aquí
 * - data: [{ id: <ID_PROD>, cantidad: <NUM> }, ...]
 * - dataUser / jefeInmediato: pueden venir como número, string o objeto { idEmp | ID_EMP | id | value }
 */
const solicitudCompra = async (comentarioEncrypt, data, dataUser, jefeInmediato) => {
  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();

    const comentario = decrypt(comentarioEncrypt);

    // Normalizador
    const pickEmpId = (v) => {
      if (v == null) return null;
      if (typeof v === 'number') return v;
      if (typeof v === 'string') {
        const n = Number(v);
        return Number.isNaN(n) ? null : n;
      }
      return (
        v.idEmp ??
        v.ID_EMP ??
        v.id ??
        v.empId ??
        (Number.isFinite(Number(v.value)) ? Number(v.value) : null)
      );
    };

    const solicitanteEmpId = pickEmpId(dataUser);
    const jefeEmpId        = pickEmpId(jefeInmediato);
    if (!solicitanteEmpId || !jefeEmpId) throw new Error('Faltan IDs: solicitanteEmpId o jefeEmpId');

    // Localizar gerente financiero activo
    const rGer = await cn.execute(
      `SELECT A.ID_EMP
         FROM EMPLEADO A
         JOIN PUESTO  B ON B.ID_PUE = A.ID_PUE
        WHERE UPPER(B.NOMBRE_PUE) = 'GERENTE FINANCIERO'
          AND A.ACTIVO_EMP = 'SI'
        FETCH FIRST 1 ROWS ONLY`
    );
    const gerenteEmpId = rGer.rows?.[0]?.[0] || null;

    // Consecutivo humano + estado EN_COTIZACION
    const noSolc  = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
    const idEssol = 4; // EN_COTIZACION

    // INSERT cabecera
    const binds = {
      solicitante: solicitanteEmpId,
      jefe:        jefeEmpId,
      gerente:     gerenteEmpId,
      idEssol,
      noSolc,
      comentario,
      idSolc: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
    };

    const rIns = await cn.execute(
      `INSERT INTO SOLICITUD_COMPRA
         (SOLICITANTE, JEFE_INMEDIATO, AUXILIAR_COMPRA, GERENTE_FINANCIERO,
          ID_ESSOL, ID_PROV, NO_SOLC, FECHA_SOLC, DESCRIPCION_SOLC)
       VALUES
         (:solicitante, :jefe, NULL, :gerente,
          :idEssol, NULL, :noSolc, SYSDATE, :comentario)
       RETURNING ID_SOLC INTO :idSolc`,
      binds
    );
    const idSolc = rIns.outBinds.idSolc[0];

    // Detalle
    if (Array.isArray(data)) {
      for (const item of data) {
        await cn.execute(
          `INSERT INTO DETALLE_SOLICITUD_COMPRA (ID_SOLC, ID_PROD, CANTIDAD_COM)
           VALUES (:idSolc, :idProd, :cant)`,
          { idSolc, idProd: item.id, cant: item.cantidad }
        );
      }
    }

    // LOG (quién la creó)
    const rUsrSol = await cn.execute(
      `SELECT ID_USR FROM USUARIO WHERE ID_EMP = :idEmp`,
      { idEmp: solicitanteEmpId }
    );
    const idUsrSol = rUsrSol.rows?.[0]?.[0] || null;

    if (idUsrSol) {
      await cn.execute(
        `INSERT INTO LOG_PROCESO_SOLICITUD (ID_SOLC, ID_USR, FECHA_LOG, COMENTARIO)
         VALUES (:id, :idUsr, SYSDATE, :comentario)`,
        { id: idSolc, idUsr: idUsrSol, comentario: 'EN_COTIZACION' }
      );
    }

    await cn.commit();
    return 1;
  } catch (err) {
    if (cn) await cn.rollback();
    console.error('solicitudCompra =>', err.message);
    return false;
  } finally {
    if (cn) await cn.close();
  }
};

const datoPrincipal = async (id) => {
  let connection;
  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT B.NOMBRE_EMP SOLICITANTE,
              C.NOMBRE_EMP JEFE_INMEDIATO,
              D.NOMBRE_ESSOL,
              A.NO_SOLC,
              A.FECHA_SOLC,
              A.DESCRIPCION_SOLC,
              E.NOMBRE_EMP AUXILIAR_COMPRA,
              F.NOMBRE_EMP GERENTE_FINANCIERO,
              A.ID_PROV,
              G.NOMBRE_PROV
         FROM SOLICITUD_COMPRA A
         LEFT JOIN EMPLEADO B ON A.SOLICITANTE = B.ID_EMP
         LEFT JOIN EMPLEADO C ON A.JEFE_INMEDIATO = C.ID_EMP
         LEFT JOIN ESTATUS_SOLICITUD D ON A.ID_ESSOL = D.ID_ESSOL
         LEFT JOIN EMPLEADO E ON A.AUXILIAR_COMPRA = E.ID_EMP
         LEFT JOIN EMPLEADO F ON A.GERENTE_FINANCIERO = F.ID_EMP
         LEFT JOIN PROVEEDOR G ON A.ID_PROV = G.ID_PROV
        WHERE A.ID_SOLC = :id`,
      [id]
    );
    if (result.rows.length === 0) return null;
    return result.rows;
  } catch (err) {
    console.error(err);
    return null;
  } finally {
    if (connection) await connection.close();
  }
};

const datoDetalle = async (id) => {
  let connection;
  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_PROD,
              B.NOMBRE_PROD,
              A.CANTIDAD_COM
         FROM DETALLE_SOLICITUD_COMPRA A
         JOIN PRODUCTO B ON B.ID_PROD = A.ID_PROD
        WHERE A.ID_SOLC = :id`,
      [id]
    );
    if (result.rows.length === 0) return null;
    return result.rows;
  } catch (err) {
    console.error(err);
    return null;
  } finally {
    if (connection) await connection.close();
  }
};

const rechazarSolicitud = async (id, comentarioEncrypt, jefeInmediato, estatus) => {
  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();

    const comentario = decrypt(comentarioEncrypt);

    await cn.execute(`UPDATE SOLICITUD_COMPRA SET ID_ESSOL = 2 WHERE ID_SOLC = :id`, { id });

    const rUsr = await cn.execute(`SELECT ID_USR FROM USUARIO WHERE ID_EMP = :idEmp`, { idEmp: jefeInmediato });
    if (rUsr.rows.length === 0) throw new Error('El jefe no tiene usuario (ID_USR)');
    const idUsrJefe = rUsr.rows[0][0];

    await cn.execute(
      `INSERT INTO LOG_PROCESO_SOLICITUD (ID_SOLC, ID_USR, FECHA_LOG, COMENTARIO)
       VALUES (:id, :idUsr, SYSDATE, :comentario)`,
      { id, idUsr: idUsrJefe, comentario: `RECHAZADO${estatus ? ' - ' + estatus : ''} - ${comentario}` }
    );

    await cn.commit();
    return 1;
  } catch (err) {
    if (cn) await cn.rollback();
    console.error('rechazarSolicitud =>', err.message);
    return false;
  } finally {
    if (cn) await cn.close();
  }
};

const autorizarSolicitud = async (id, comentarioEncrypt, jefeInmediato, estatus, detalleSolcitud, auxiliar) => {
  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();

    const comentario = decrypt(comentarioEncrypt);

    await cn.execute(`DELETE FROM DETALLE_SOLICITUD_COMPRA WHERE ID_SOLC = :id`, { id });
    if (Array.isArray(detalleSolcitud)) {
      for (const item of detalleSolcitud) {
        await cn.execute(
          `INSERT INTO DETALLE_SOLICITUD_COMPRA (ID_SOLC, ID_PROD, CANTIDAD_COM)
           VALUES (:id, :idProd, :cant)`,
          { id, idProd: item.id, cant: item.cantidad }
        );
      }
    }

    const rUsr = await cn.execute(`SELECT ID_USR FROM USUARIO WHERE ID_EMP = :idEmp`, { idEmp: jefeInmediato });
    if (rUsr.rows.length === 0) throw new Error('El jefe no tiene usuario (ID_USR)');
    const idUsrJefe = rUsr.rows[0][0];

    await cn.execute(
      `INSERT INTO LOG_PROCESO_SOLICITUD (ID_SOLC, ID_USR, FECHA_LOG, COMENTARIO)
       VALUES (:id, :idUsr, SYSDATE, :comentario)`,
      { id, idUsr: idUsrJefe, comentario: `AUTORIZACION INMEDIATA${estatus ? ' - ' + estatus : ''} - ${comentario}` }
    );

    await cn.execute(
      `UPDATE SOLICITUD_COMPRA
          SET ID_ESSOL = 3,
              AUXILIAR_COMPRA = :aux
        WHERE ID_SOLC = :id`,
      { aux: auxiliar, id }
    );

    await cn.commit();
    return 1;
  } catch (err) {
    if (cn) await cn.rollback();
    console.error('autorizarSolicitud =>', err.message);
    return false;
  } finally {
    if (cn) await cn.close();
  }
};

/**
 * Bandeja del GERENTE FINANCIERO:
 * Todas las solicitudes asignadas a él en EN_COTIZACION (ID_ESSOL = 4).
 */
const bandejaGerente = async (idEmp) => {
  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();

    const result = await cn.execute(
      `SELECT
         sc.ID_SOLC,
         sol.NOMBRE_EMP    AS SOLICITANTE,
         ger.NOMBRE_EMP    AS GERENTE,
         es.NOMBRE_ESSOL   AS ESTATUS,
         sc.NO_SOLC,
         TO_CHAR(sc.FECHA_SOLC, 'YYYY-MM-DD HH24:MI') AS FECHA_SOLC
       FROM SOLICITUD_COMPRA sc
       JOIN EMPLEADO sol ON sol.ID_EMP = sc.SOLICITANTE
       JOIN EMPLEADO ger ON ger.ID_EMP = sc.GERENTE_FINANCIERO
       JOIN ESTATUS_SOLICITUD es ON es.ID_ESSOL = sc.ID_ESSOL
      WHERE sc.GERENTE_FINANCIERO = :idEmp
        AND sc.ID_ESSOL IN (4)   -- EN_COTIZACION
      ORDER BY sc.FECHA_SOLC DESC`,
      { idEmp }
    );

    return result.rows || [];
  } catch (err) {
    console.error('bandejaGerente =>', err.message);
    return [];
  } finally {
    if (cn) await cn.close();
  }
};

const consultAuxiliar = async () => {
  let connection;
  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_EMP,
              A.NOMBRE_EMP
         FROM EMPLEADO A
         JOIN PUESTO B ON B.ID_PUE = A.ID_PUE
        WHERE B.ID_ARE = 2
          AND A.ACTIVO_EMP = 'SI'`
    );

    if (result.rows.length === 0) return [];
    return result.rows;
  } catch (err) {
    console.error(err);
    return null;
  } finally {
    if (connection) await connection.close();
  }
};

// Lista de proveedores activos (para combos)
const listarProveedores = async () => {
  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();

    const q = `
      SELECT ID_PROV, NOMBRE_PROV
        FROM PROVEEDOR
       WHERE UPPER(NVL(ACTIVO_PROV,'SI')) = 'SI'
       ORDER BY NOMBRE_PROV
    `;
    const r = await cn.execute(q);
    console.log('[listarProveedores] rows:', r.rows?.length ?? 0);
    return r.rows;
  } catch (err) {
    console.error('listarProveedores =>', err.message);
    return [];
  } finally {
    if (cn) await cn.close();
  }
};

// Seleccionar proveedor y avanzar estatus a "APROBADA_GERENCIA"
const seleccionarProveedor = async (id, idProv) => {
  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();

    const idSolc = Number(id);
    const proveedorId = Number(idProv);
    if (!Number.isFinite(idSolc) || !Number.isFinite(proveedorId)) {
      throw new Error('Parametros invalidos: id o idProv no numericos');
    }

    const rProv = await cn.execute(
      `SELECT NOMBRE_PROV, ACTIVO_PROV
         FROM PROVEEDOR
        WHERE ID_PROV = :idProv`,
      { idProv: proveedorId }
    );
    if (rProv.rows.length === 0) throw new Error('Proveedor no existe');
    const [nombreProv, activoProv] = rProv.rows[0];
    if ((activoProv || '').toString().toUpperCase() !== 'SI') {
      throw new Error('Proveedor inactivo');
    }

    let gerenteEmpId = null;
    const rSol = await cn.execute(
      `SELECT GERENTE_FINANCIERO
         FROM SOLICITUD_COMPRA
        WHERE ID_SOLC = :id`,
      { id: idSolc }
    );
    gerenteEmpId = rSol.rows?.[0]?.[0] || null;

    if (!gerenteEmpId) {
      const rGer = await cn.execute(
        `SELECT A.ID_EMP
           FROM EMPLEADO A
           JOIN PUESTO  B ON B.ID_PUE = A.ID_PUE
          WHERE UPPER(B.NOMBRE_PUE) = 'GERENTE FINANCIERO'
            AND A.ACTIVO_EMP = 'SI'
          FETCH FIRST 1 ROWS ONLY`
      );
      gerenteEmpId = rGer.rows?.[0]?.[0] || null;
    }

    await cn.execute(
      `UPDATE SOLICITUD_COMPRA
          SET ID_PROV = :idProv,
              ID_ESSOL = 5,
              GERENTE_FINANCIERO = COALESCE(GERENTE_FINANCIERO, :ger)
        WHERE ID_SOLC = :id`,
      { id: idSolc, idProv: proveedorId, ger: gerenteEmpId }
    );

    let idUsrGer = null;
    if (gerenteEmpId) {
      const rUsr = await cn.execute(
        `SELECT ID_USR FROM USUARIO WHERE ID_EMP = :idEmp`,
        { idEmp: gerenteEmpId }
      );
      idUsrGer = rUsr.rows?.[0]?.[0] || null;
    }

    await cn.execute(
      `INSERT INTO LOG_PROCESO_SOLICITUD (ID_SOLC, ID_USR, FECHA_LOG, COMENTARIO)
       VALUES (:id, :idUsr, SYSDATE, :comentario)`,
      {
        id: idSolc,
        idUsr: idUsrGer,
        comentario: `APROBADA_GERENCIA - PROVEEDOR SELECCIONADO: ${nombreProv}`
      }
    );

    await cn.commit();
    return 1;
  } catch (err) {
    if (cn) await cn.rollback();
    console.error('seleccionarProveedor =>', err.message);
    return false;
  } finally {
    if (cn) await cn.close();
  }
};

/* ===========================================================
   NUEVO: Bandeja combinada por responsable (Jefe/Gerente)
   Devuelve columnas en este orden:
   [ NO_SOLC, SOLICITANTE, PERSONA_CARGO, ESTATUS, FECHA_SOLC ]
   =========================================================== */
const bandejaPorResponsable = async (idEmp) => {
  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();

    const q = `
      SELECT
        sc.NO_SOLC,
        sol.NOMBRE_EMP AS SOLICITANTE,
        CASE
          WHEN sc.ID_ESSOL = 1 THEN je.NOMBRE_EMP
          WHEN sc.ID_ESSOL = 4 THEN ger.NOMBRE_EMP
          ELSE NVL(ger.NOMBRE_EMP, je.NOMBRE_EMP)
        END AS PERSONA_CARGO,
        es.NOMBRE_ESSOL AS ESTATUS,
        TO_CHAR(sc.FECHA_SOLC, 'YYYY-MM-DD HH24:MI') AS FECHA_SOLC
      FROM SOLICITUD_COMPRA sc
      JOIN EMPLEADO sol ON sol.ID_EMP = sc.SOLICITANTE
      LEFT JOIN EMPLEADO je  ON je.ID_EMP  = sc.JEFE_INMEDIATO
      LEFT JOIN EMPLEADO ger ON ger.ID_EMP = sc.GERENTE_FINANCIERO
      JOIN ESTATUS_SOLICITUD es ON es.ID_ESSOL = sc.ID_ESSOL
      WHERE
            (sc.JEFE_INMEDIATO     = :idEmp AND sc.ID_ESSOL = 1)  -- CREADA
         OR (sc.GERENTE_FINANCIERO = :idEmp AND sc.ID_ESSOL = 4)  -- EN_COTIZACION
      ORDER BY sc.FECHA_SOLC DESC
    `;

    const r = await cn.execute(q, { idEmp });
    return r.rows || [];
  } catch (err) {
    console.error('bandejaPorResponsable =>', err.message);
    return [];
  } finally {
    if (cn) await cn.close();
  }
};

module.exports = {
  solicitudCompra,
  datoPrincipal,
  datoDetalle,
  rechazarSolicitud,
  autorizarSolicitud,
  consultAuxiliar,
  bandejaGerente,      // la dejamos por compatibilidad
  listarProveedores,
  seleccionarProveedor,
  bandejaPorResponsable
};

const oracledb = require('oracledb');
const { getPool } = require('../config/dbConfig');
const { decrypt } = require('../data/functions');

const authenticateUser = async (usernameEncrypt, passwordEncrypt) => {
  let connection;
  try {
    const username = decrypt(usernameEncrypt).trim();
    const password = decrypt(passwordEncrypt); // texto plano del cliente

    const pool = await getPool();
    connection = await pool.getConnection();

    const sql = `
      SELECT ID_USR, USUARIO_USR, PASSWORD_USR
      FROM USUARIO
      WHERE UPPER(TRIM(USUARIO_USR)) = UPPER(:u)
        AND ACTIVO_USR = 'SI'
    `;
    const rs = await connection.execute(
      sql,
      { u: username },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    if (rs.rows.length === 0) return null;

    const row = rs.rows[0];
    const stored = String(row.PASSWORD_USR ?? '');

    // 1) Coincidencia en claro
    let ok = (password === stored);

    // 2) Si no, intenta descifrar lo guardado en BD
    if (!ok) {
      try {
        const decStored = decrypt(stored);   // si no es AES válido, lanzará o quedará ''
        ok = (password === decStored);
      } catch (_) { /* ignorar */ }
    }

    return ok ? { id: row.ID_USR, username: row.USUARIO_USR } : null;
  } catch (err) {
    console.error('auth error:', err);
    return null;
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { authenticateUser };

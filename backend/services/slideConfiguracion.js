const { getPool } = require('../config/dbConfig');
const { decrypt } = require('../data/functions');

const consultSlide = async (usernameEncrypt, moduleEncrypt) => {
  let connection;
  
  usernameEncrypt = decrypt(usernameEncrypt);
  moduleEncrypt = decrypt(moduleEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.*
        FROM OPCION_SC A
            LEFT JOIN PERMISO B ON B.ID_OPSC = A.ID_OPSC
            LEFT JOIN AREA C ON B.ID_ARE = C.ID_ARE
            LEFT JOIN PUESTO D ON C.ID_ARE = D.ID_ARE
            LEFT JOIN EMPLEADO E ON D.ID_PUE = E.ID_PUE
            LEFT JOIN USUARIO F ON E.ID_EMP = F.ID_EMP
        WHERE F.USUARIO_USR = :usernameEncrypt 
            AND A.MODULO_OPSC = :moduleEncrypt
            AND A.ACTIVO_OPSC = 'SI'
        ORDER BY A.ID_OPSC`,
      [usernameEncrypt, moduleEncrypt]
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

module.exports = { consultSlide  };
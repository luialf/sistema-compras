const { getPool } = require('../config/dbConfig');
const { decrypt } = require('../data/functions');

const consultDataUser = async (usernameEncrypt) => {
  let connection;
  
  usernameEncrypt = decrypt(usernameEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.*,
              C.ID_ARE
        FROM EMPLEADO A
            LEFT JOIN USUARIO B ON B.ID_EMP = A.ID_EMP
            LEFT JOIN PUESTO C ON A.ID_PUE = C.ID_PUE
        WHERE B.USUARIO_USR = :usernameEncrypt 
            AND ACTIVO_USR = 'SI'`,
      [usernameEncrypt]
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

module.exports = { consultDataUser  };
const { getPool } = require('../config/dbConfig');
const { decrypt } = require('../data/functions');

const authenticateUser = async (usernameEncrypt, passwordEncrypt) => {
  let connection;
  
  usernameEncrypt = decrypt(usernameEncrypt);
  passwordEncrypt = decrypt(passwordEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT * FROM USUARIO WHERE USUARIO_USR = :usernameEncrypt AND ACTIVO_USR = 'SI'`,
      [usernameEncrypt]
    );

    const user = result.rows[0];
    if (user[2] == usernameEncrypt && passwordEncrypt == decrypt(user[3])) {
      return { id: user[0], username: user[2] };
    } else {
      return null;
    }
  } catch (err) {
    console.error(err);
    return null;
  } finally {
    if (connection) {
      await connection.close();
    }
  }
};

module.exports = { authenticateUser };
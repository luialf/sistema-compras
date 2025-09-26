const { getPool } = require('../config/dbConfig');
const { decrypt } = require('../data/functions');

const consultProveedor = async () => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT * 
          FROM PROVEEDOR 
       WHERE ACTIVO_PROV = 'SI' 
          ORDER BY ID_PROV`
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

const saveProveedor = async (proveedorEncrypt, direccionEncrypt, nit, telefono, correoEncrypt) => {
  let connection;

  proveedorEncrypt = decrypt(proveedorEncrypt);
  direccionEncrypt = decrypt(direccionEncrypt);
  correoEncrypt = decrypt(correoEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const validarExiste = await connection.execute(
      `SELECT * FROM PROVEEDOR WHERE NOMBRE_PROV = :proveedorEncrypt`,
      [proveedorEncrypt]
    );

    if (validarExiste.rows.length > 0) {
      return 2;
    }

    const correlativo = await connection.execute(
      `SELECT CASE WHEN MAX(ID_PROV)+1 IS NULL THEN 1 ELSE MAX(ID_PROV)+1 END CORRELATIVO FROM PROVEEDOR`
    );
    const idProv = correlativo.rows[0][0];

    const result = await connection.execute(
      `INSERT INTO PROVEEDOR VALUES(:idProv, :proveedorEncrypt, :direccionEncrypt, :nit, :telefono, :correoEncrypt, 'SI')`,
      [idProv, proveedorEncrypt, direccionEncrypt, nit, telefono, correoEncrypt]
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

const editProveedor = async (id, proveedorEncrypt, direccionEncrypt, nit, telefono, correoEncrypt) => {
  let connection;

  proveedorEncrypt = decrypt(proveedorEncrypt);
  direccionEncrypt = decrypt(direccionEncrypt);
  correoEncrypt = decrypt(correoEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `UPDATE PROVEEDOR SET NOMBRE_PROV = :proveedorEncrypt,
                            DIRECCION_PROV = :direccionEncrypt,
                            NIT_PROV = :nit,
                            TELEFONO_PROV = :telefono,
                            CORREO_PROV = :correoEncrypt
       WHERE ID_PROV = :id`,
      [proveedorEncrypt, direccionEncrypt, nit, telefono, correoEncrypt, id]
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

const deleteProveedor = async (id) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `UPDATE PROVEEDOR SET ACTIVO_PROV = 'NO'
       WHERE ID_PROV = :id`,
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

module.exports = { consultProveedor, saveProveedor, editProveedor, deleteProveedor };
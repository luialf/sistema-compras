const { getPool } = require('../config/dbConfig');
const { decrypt } = require('../data/functions');

const consultProducto = async () => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `SELECT A.ID_PROD,
              A.ID_PROV,
              B.NOMBRE_PROV,
              A.ID_ARE,
              C.NOMBRE_ARE,
              A.NOMBRE_PROD,
              A.DESCRIPCION_PROD,
              A.CANTIDAD
        FROM PRODUCTO A
            LEFT JOIN PROVEEDOR B ON A.ID_PROV = B.ID_PROV
            LEFT JOIN AREA C ON A.ID_ARE = C.ID_ARE
        WHERE A.ACTIVO_PROD = 'SI' 
            ORDER BY A.ID_PROD`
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

const saveProducto = async (proveedor, area, nombreEncrypt, descripcionEncrypt, cantidad) => {
  let connection;

  nombreEncrypt = decrypt(nombreEncrypt);
  descripcionEncrypt = decrypt(descripcionEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const validarExiste = await connection.execute(
      `SELECT * FROM PRODUCTO WHERE NOMBRE_PROD = :nombreEncrypt AND ACTIVO_PROD = 'SI'`,
      [nombreEncrypt]
    );

    if (validarExiste.rows.length > 0) {
      return 2;
    }

    const correlativo = await connection.execute(
      `SELECT CASE WHEN MAX(ID_PROD)+1 IS NULL THEN 1 ELSE MAX(ID_PROD)+1 END CORRELATIVO FROM PRODUCTO`
    );
    const idProd = correlativo.rows[0][0];

    const result = await connection.execute(
      `INSERT INTO PRODUCTO VALUES(:idProd, :proveedor, :area, :nombreEncrypt, :descripcionEncrypt, 'SI', :cantidad)`,
      {
        idProd,
        proveedor,
        area,
        nombreEncrypt,
        descripcionEncrypt,
        cantidad
      }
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

const editProducto = async (id, proveedor, area, nombreEncrypt, descripcionEncrypt, cantidad) => {
  let connection;

  nombreEncrypt = decrypt(nombreEncrypt);
  descripcionEncrypt = decrypt(descripcionEncrypt);

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `UPDATE PRODUCTO SET ID_PROV = :proveedor,
                            ID_ARE = :area,
                            NOMBRE_PROD = :nombreEncrypt,
                            DESCRIPCION_PROD = :descripcionEncrypt,
                            CANTIDAD = :cantidad
       WHERE ID_PROD = :id`,
      [proveedor, area, nombreEncrypt, descripcionEncrypt, cantidad, id]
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

const deleteProducto = async (id) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const result = await connection.execute(
      `UPDATE PRODUCTO SET ACTIVO_PROD = 'NO'
       WHERE ID_PROD = :id`,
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

module.exports = { consultProducto, saveProducto, editProducto, deleteProducto };
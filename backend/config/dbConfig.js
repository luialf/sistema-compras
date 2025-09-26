const oracledb = require('oracledb');

const dbConfig = {
  user: 'analisis',
  password: '1234',
  connectString: '20.3.233.114:1521/xe'
  /*user: 'AARON',
  password: 'AARONDB',
  connectString: 'localhost:1521/orcl'*/
};

let pool;

async function init() {
  try {
    pool = await oracledb.createPool(dbConfig);
    console.log('Pool created');
  } catch (err) {
    console.error('Error creating pool:', err);
  }
}

init();

async function getPool() {
  if (!pool) {
    await init();
  }
  return pool;
}

module.exports = { oracledb, getPool };
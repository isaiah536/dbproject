// server/db.js
const oracledb = require('oracledb');

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

async function getConnection() {
  return await oracledb.getConnection({
    user: 'd202102664',
    password: '2795',
    connectString: 'localhost:1521/XE' // XE 또는 XEPDB1은 본인 환경에 맞게
  });
}

module.exports = { getConnection };

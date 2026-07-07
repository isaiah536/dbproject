const express = require('express');
const router = express.Router();
const { getConnection } = require('../db');

router.get('/:userid', async (req, res) => {
  const userid = req.params.userid;
  const { from, to } = req.query;

  console.log('✅ 예약 조회 요청:', userid, from, to);
  let conn;
  try {
    conn = await getConnection();

    let query = `
      SELECT R.FLIGHTNO,
             TO_CHAR(R.DEPARTUREDATETIME, 'YYYY/MM/DD HH24:MI') AS DEPARTUREDATETIME,
             TO_CHAR(R.RESERVEDATETIME, 'YYYY/MM/DD HH24:MI') AS RESERVEDATETIME,
             R.SEATCLASS,
             R.PAYMENT,
             A.DEPARTUREAIRPORT,
             A.ARRIVALAIRPORT,
             A.AIRLINE
      FROM RESERVE R
      JOIN SEATS S
        ON R.FLIGHTNO = S.FLIGHTNO
       AND R.DEPARTUREDATETIME = S.DEPARTUREDATETIME
       AND R.SEATCLASS = S.SEATCLASS
      JOIN AIRPLAIN A
        ON R.FLIGHTNO = A.FLIGHTNO
       AND R.DEPARTUREDATETIME = A.DEPARTUREDATETIME
      WHERE R.CNO = :userid
    `;

    const binds = { userid };

    if (from) {
      query += ` AND R.RESERVEDATETIME >= TO_DATE(:fromDate, 'YYYY-MM-DD')`;
      binds.fromDate = from;
    }
    if (to) {
      query += ` AND R.RESERVEDATETIME < TO_DATE(:toDate, 'YYYY-MM-DD') + 1`;
      binds.toDate = to;
    }

    query += ` ORDER BY R.RESERVEDATETIME DESC`;

    const result = await conn.execute(query, binds);
    res.json(result.rows);
  } catch (err) {
    console.error('❌ 예약 조회 오류:', err);
    res.status(500).json({ error: '예약 조회 실패' });
  } finally {
    if (conn) await conn.close();
  }
});
module.exports = router;
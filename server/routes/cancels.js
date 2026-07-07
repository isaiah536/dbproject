const express = require('express');
const router = express.Router();
const { getConnection } = require('../db');

router.get('/:userid', async (req, res) => {
  const { userid } = req.params;
  const { from, to } = req.query;

  console.log('✅ 취소 내역 조회 요청:', userid, from, to);

  let conn;
  try {
    conn = await getConnection();

    let query = `
      SELECT C.FLIGHTNO,
             C.SEATCLASS,
             C.REFUND,
             TO_CHAR(C.CANCELDATETIME, 'YYYY-MM-DD HH24:MI') AS CANCELDATETIME,
             TO_CHAR(C.DEPARTUREDATETIME, 'YYYY-MM-DD HH24:MI') AS DEPARTUREDATETIME,
             TO_CHAR(A.ARRIVALDATETIME, 'YYYY-MM-DD HH24:MI') AS ARRIVALDATETIME,
             A.AIRLINE,
             A.DEPARTUREAIRPORT,
             A.ARRIVALAIRPORT
      FROM CANCEL C
      JOIN AIRPLAIN A 
        ON C.FLIGHTNO = A.FLIGHTNO 
       AND C.DEPARTUREDATETIME = A.DEPARTUREDATETIME
      WHERE C.CNO = :userid
    `;

    const binds = { userid };

    if (from) {
      query += ` AND C.CANCELDATETIME >= TO_DATE(:fromDate, 'YYYY-MM-DD')`;
      binds.fromDate = from;
    }
    if (to) {
      query += ` AND C.CANCELDATETIME < TO_DATE(:toDate, 'YYYY-MM-DD') + 1`;
      binds.toDate = to;
    }

    query += ` ORDER BY C.CANCELDATETIME DESC`;

    const result = await conn.execute(query, binds);
    console.log('📦 전송 데이터:', result.rows);
    res.json(result.rows);
  } catch (err) {
    console.error('❌ 취소 내역 조회 오류:', err);
    res.status(500).json({ error: '취소 내역 조회 실패' });
  } finally {
    if (conn) {
      try {
        await conn.close();
      } catch (closeErr) {
        console.error('❗ DB 연결 종료 오류:', closeErr);
      }
    }
  }
});

module.exports = router;

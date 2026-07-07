const express = require('express');
const router = express.Router();
const { getConnection } = require('../db');

router.get('/', async (req, res) => {
  const { from, to, date, seatclass } = req.query;

  try {
    const conn = await getConnection();
    let query = `
      SELECT DISTINCT a.AIRLINE, a.FLIGHTNO,
             TO_CHAR(a.DEPARTUREDATETIME, 'YYYY-MM-DD HH24:MI') AS DEPARTURE_TIME,
             TO_CHAR(a.ARRIVALDATETIME, 'YYYY-MM-DD HH24:MI') AS ARRIVAL_TIME,
             a.DEPARTUREAIRPORT, a.ARRIVALAIRPORT
      FROM AIRPLAIN a
      JOIN SEATS s ON a.FLIGHTNO = s.FLIGHTNO AND a.DEPARTUREDATETIME = s.DEPARTUREDATETIME
      WHERE a.DEPARTUREAIRPORT = :dep
        AND a.ARRIVALAIRPORT = :arr
        AND TRUNC(a.DEPARTUREDATETIME) = TO_DATE(:flightDate, 'YYYY-MM-DD')
    `;

    const params = {
      dep: from,
      arr: to,
      flightDate: date
    };

    if (seatclass) {
      query += ' AND s.SEATCLASS = :seatclass';
      params.seatclass = seatclass;
    }

    const result = await conn.execute(query, params);
    await conn.close();

    console.log("💬 검색 요청:", req.query);
    res.json(result.rows);
  } catch (err) {
    console.error('❌ AIRPLAIN 검색 오류:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const { getConnection } = require('../db');

router.get('/', async (req, res) => {
  const { flightNo, datetime } = req.query;

  try {
    const conn = await getConnection();
    const result = await conn.execute(
      `SELECT SEATCLASS, PRICE, NO_OF_SEATS
       FROM SEATS
       WHERE FLIGHTNO = :flightNo
         AND DEPARTUREDATETIME = TO_TIMESTAMP(:datetime, 'YYYY-MM-DD"T"HH24:MI')
       ORDER BY PRICE ASC`,
      { flightNo, datetime }
    );
    await conn.close();

    console.log("📦 좌석 정보 조회:", req.query);
    res.json(result.rows);
  } catch (err) {
    console.error('❌ SEATS 조회 오류:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const { getConnection } = require('../db');

router.post('/', async (req, res) => {
  const { flightNo, datetime, seatClass, userId } = req.body;
  console.log("✅ 서버 수신 바디:", req.body);

  try {
    const conn = await getConnection();

    // 좌석 수 확인
    const check = await conn.execute(
      `SELECT PRICE, NO_OF_SEATS FROM SEATS 
       WHERE FLIGHTNO = :flightNo 
         AND DEPARTUREDATETIME = TO_TIMESTAMP(:datetime, 'YYYY-MM-DD"T"HH24:MI')
         AND SEATCLASS = :seatClass`,
      { flightNo, datetime, seatClass }
    );

    const row = check.rows[0];
    if (!row || row.NO_OF_SEATS <= 0) {
      await conn.close();
      return res.status(400).json({ success: false, message: '해당 좌석이 없습니다.' });
    }

    const payment = row.PRICE;

    // 좌석 수 감소
    await conn.execute(
      `UPDATE SEATS SET NO_OF_SEATS = NO_OF_SEATS - 1 
       WHERE FLIGHTNO = :flightNo 
         AND DEPARTUREDATETIME = TO_TIMESTAMP(:datetime, 'YYYY-MM-DD"T"HH24:MI')
         AND SEATCLASS = :seatClass`,
      { flightNo, datetime, seatClass }
    );

    // 로그로 바인딩 값 확인
    const bindData = {
      flightNo,
      datetime,
      seatClass,
      payment,
      cno: userId  // ✅ 주의: RESERVE 테이블의 CNO 컬럼
    };
    console.log("📦 INSERT 바인딩 값:", bindData);

    // 예약 테이블에 INSERT (autoCommit 추가)
    await conn.execute(
      `INSERT INTO RESERVE (
         FLIGHTNO, DEPARTUREDATETIME, SEATCLASS, PAYMENT, RESERVEDATETIME, CNO
       ) VALUES (
         :flightNo, TO_TIMESTAMP(:datetime, 'YYYY-MM-DD"T"HH24:MI'), :seatClass, :payment, SYSTIMESTAMP, :cno
       )`,
      bindData,
      { autoCommit: true }
    );

    await conn.close();
    res.json({ success: true, message: '예약이 완료되었습니다.' });

  } catch (err) {
    console.error('❌ 예약 오류:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

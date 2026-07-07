const express = require('express');
const router = express.Router();
const { getConnection } = require('../db');

// 위약금 계산 함수
function calculatePenalty(departureDateTime) {
  const now = new Date();
  const dep = new Date(departureDateTime);
  const diff = Math.floor((dep - now) / (1000 * 60 * 60 * 24)); // 일 단위 차이

  if (diff >= 15) return 150000;
  if (diff >= 4) return 180000;
  if (diff >= 1) return 250000;
  return 'full'; // 당일 혹은 출발 이후
}

router.post('/', async (req, res) => {
  const { flightNo, datetime, seatClass, userId, preview } = req.body;
  console.log('✅ cancel.js 요청됨:', req.body);

  try {
    const conn = await getConnection();

    // 예약 정보 조회
    const result = await conn.execute(
      `SELECT PAYMENT, TO_CHAR(DEPARTUREDATETIME, 'YY/MM/DD HH24:MI:SS.FF') AS DEPARTUREDATETIME
       FROM RESERVE
       WHERE FLIGHTNO = :flightNo 
         AND DEPARTUREDATETIME = TO_TIMESTAMP(:datetime, 'YY/MM/DD HH24:MI:SS.FF')
         AND SEATCLASS = :seatClass 
         AND CNO = :userId`,
      { flightNo, datetime, seatClass, userId }
    );

    if (result.rows.length === 0) {
      await conn.close();
      return res.status(404).json({ success: false, message: '예약 정보를 찾을 수 없습니다.' });
    }

    const payment = result.rows[0].PAYMENT;
    const depTime = new Date(result.rows[0].DEPARTUREDATETIME);
    const now = new Date();

    // ✅ 출발 시간이 현재보다 이르면 취소 불가
    if (depTime <= now) {
      await conn.close();
      return res.status(400).json({ success: false, message: '이미 출발한 항공편은 취소할 수 없습니다.' });
    }

    // 위약금 계산
    const penalty = calculatePenalty(depTime);
    const penaltyAmount = penalty === 'full' ? payment : penalty;
    const refund = penalty === 'full' ? 0 : payment - penalty;

    // ✅ preview 모드일 경우 위약금/환불액만 반환
    if (preview) {
      await conn.close();
      return res.json({ success: true, penalty: penaltyAmount, refund });
    }

    // 예약 삭제
    await conn.execute(
      `DELETE FROM RESERVE 
       WHERE FLIGHTNO = :flightNo 
         AND DEPARTUREDATETIME = TO_TIMESTAMP(:datetime, 'YY/MM/DD HH24:MI:SS.FF')
         AND SEATCLASS = :seatClass 
         AND CNO = :userId`,
      { flightNo, datetime, seatClass, userId }
    );
    // 취소 내역 저장
    await conn.execute(
    `INSERT INTO CANCEL (FLIGHTNO, DEPARTUREDATETIME, SEATCLASS, REFUND, CANCELDATETIME, CNO)
    VALUES (:flightNo, TO_TIMESTAMP(:datetime, 'YY/MM/DD HH24:MI:SS.FF'), :seatClass, :refund, SYSTIMESTAMP, :userId)`,
    { flightNo, datetime, seatClass, refund, userId }
    );

    // 좌석 복원
    await conn.execute(
      `UPDATE SEATS 
       SET NO_OF_SEATS = NO_OF_SEATS + 1 
       WHERE FLIGHTNO = :flightNo 
         AND DEPARTUREDATETIME = TO_TIMESTAMP(:datetime, 'YY/MM/DD HH24:MI:SS.FF')
         AND SEATCLASS = :seatClass`,
      { flightNo, datetime, seatClass }
    );

    await conn.commit();
    await conn.close();

    res.json({
      success: true,
      message: '예약이 취소되었습니다.',
      penalty: penaltyAmount,
      refund
    });

  } catch (err) {
    console.error('❌ 예약 취소 처리 중 오류:', err);
    res.status(500).json({ success: false, message: '예약 취소 실패: ' + err.message });
  }
});

module.exports = router;

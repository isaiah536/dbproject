const express = require('express');
const router = express.Router();
const { getConnection } = require('../db');

// 항공편별 예약 수 (GROUP BY)
// 📊 항공편별 예약 수 (GROUP BY)
router.get('/stats', async (req, res) => {
  try {
    const conn = await getConnection();
    const result = await conn.execute(
      `SELECT A.AIRLINE, R.FLIGHTNO, COUNT(*) AS COUNT
       FROM RESERVE R
       JOIN AIRPLAIN A ON R.FLIGHTNO = A.FLIGHTNO AND R.DEPARTUREDATETIME = A.DEPARTUREDATETIME
       GROUP BY A.AIRLINE, R.FLIGHTNO
       ORDER BY COUNT DESC`
    );
    console.log("💬 통계 조회 요청:", req.query);
    console.log("▶ 원본 rows:", result.rows);

    const rows = result.rows ?? [];
    await conn.close();

    res.json(rows);  // 그냥 그대로 전달
  } catch (err) {
    console.error('❌ 통계 조회 오류:', err);
    res.status(500).json({ error: '통계 조회 실패' });
  }
});

// 📈 고객별 누적 결제금액 및 순위 (윈도우 함수)
router.get('/window-stats', async (req, res) => {
  try {
    const conn = await getConnection();
    const result = await conn.execute(
      `SELECT CNO, SUM(PAYMENT) AS TOTAL,
              RANK() OVER (ORDER BY SUM(PAYMENT) DESC) AS RANK
       FROM RESERVE
       GROUP BY CNO`
    );
    console.log("💬 윈도우 통계 조회 요청:", req.query);
    const rows = result.rows ?? [];
    console.log("▶ 원본 rows:", result.rows);

    await conn.close();

    res.json(rows.map(r => ({
      cno: r.CNO,
      total: r.TOTAL,
      rank: r.RANK
    })));

  } catch (err) {
    console.error('❌ 윈도우 통계 오류:', err);
    res.status(500).json({ error: '윈도우 통계 실패' });
  }
});
module.exports = router;
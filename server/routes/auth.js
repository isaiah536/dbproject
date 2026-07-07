const express = require('express');
const router = express.Router();
const { getConnection } = require('../db');

router.post('/', async (req, res) => {
  const { userid, password } = req.body;
  console.log('🟡 로그인 요청:', userid, password);

  try {
    const conn = await getConnection();
    const result = await conn.execute(
      `SELECT CNO, NAME FROM CUSTOMER WHERE CNO = :userid AND PASSWD = :password`,
      { userid, password }
    );
    await conn.close();

    console.log('🟢 쿼리 결과:', result.rows);

    if (result.rows.length > 0) {
      const user = result.rows[0];
      res.json({ success: true, user: { userid: user.CNO, name: user.NAME } });
    } else {
      res.status(401).json({ success: false, message: '아이디 또는 비밀번호가 틀렸습니다.' });
    }

  } catch (err) {
    console.error('❌ DB 오류:', err);
    res.status(500).json({ success: false, message: '서버 오류: ' + err.message });
  }
});

module.exports = router;

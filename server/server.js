const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

// 라우터 등록
app.use('/api/login', require('./routes/auth'));
app.use('/api/airplain', require('./routes/airplain'));
app.use('/api/seats', require('./routes/seats'));
app.use('/api/reserve', require('./routes/reservation'));
app.use('/api/reservations', require('./routes/reservations'));
app.use('/api/cancel', require('./routes/cancel')); // ✅ 여기 반드시 존재
app.use('/api/cancels', require('./routes/cancels')); // ✅ /api/cancels/:userid
app.use('/api/admin', require('./routes/admin')); // ✅ 관리자 통계 API
app.listen(5000, () => {
  console.log('✅ API 서버 실행 중 → http://localhost:5000');
});

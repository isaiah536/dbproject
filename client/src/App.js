import React, { useEffect, useState, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';

function App() {
  const [user, setUser] = useState(null); // 로그인 상태
  
  useEffect(() => {
  const stored = localStorage.getItem('user');
  if (stored) {
    setUser(JSON.parse(stored));
  }
  }, []);
  // ✅ 상태 선언 위치

  const handleLogout = () => {
    setUser(null);                        // ✅ 상태 초기화
    localStorage.removeItem('user');     // ✅ 브라우저 저장소 제거
  };
  return (
    <Router>
      <div style={{ fontFamily: 'Arial, sans-serif' }}>
        <Header user={user} onLogout={handleLogout} />
        <main style={{ padding: '2rem' }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<FlightSearch user={user} />} />
            <Route path="/login" element={<Login onLogin={setUser} />} />
            <Route path="/reservations" element={<Reservations user={user} />} />
            <Route path="/admin" element={user?.userid === 'C999' ? <Admin /> : <Unauthorized />}/>
          </Routes>
        </main>
        <footer style={{ textAlign: 'center', padding: '1rem', color: '#888' }}>
          © 2025 DB202102664 여현서. All rights reserved.
        </footer>
      </div>
    </Router>
  );
}

function Header({ user, onLogout }) {
  return (
    <header style={{
      backgroundColor: '#004aad',
      color: 'white',
      padding: '1rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <div>
        <h1 style={{ margin: 0 }}>DB202102664 여현서</h1>
        <nav>
          <Link to="/" style={{ color: 'white', marginRight: '1rem' }}>홈</Link>
          <Link to="/search" style={{ color: 'white', marginRight: '1rem' }}>항공편 검색</Link>
          <Link to="/reservations" style={{ color: 'white', marginRight: '1rem' }}>예약/취소 내역</Link>
          <Link to="/admin" style={{ color: 'white' }}>관리자</Link>
        </nav>
      </div>
      <div>
        {user ? (
          <>
            <span>안녕하세요, <strong>{user.name}</strong>님 </span>
            <button onClick={onLogout} style={{ marginLeft: '1rem' }}>로그아웃</button>
          </>
        ) : (
          <Link to="/login" style={{ color: 'white', textDecoration: 'underline' }}>로그인</Link>
        )}
      </div>
    </header>
  );
}

function Login({ onLogin }) {
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userid = e.target.userid.value;
    const password = e.target.password.value;
    console.log('🟡 로그인 요청:', userid, password);
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userid, password })
      });

      const data = await response.json();
      console.log('🟢 로그인 응답:', data);
      
      if (data.success) {
  onLogin(data.user); // 기존 유지
  localStorage.setItem('user', JSON.stringify(data.user)); // ⬅️ 추가
  navigate('/');
}


    } catch (err) {
      console.error(err);
      alert('서버 오류');
    }
  };

  return (
    <div>
      <h2>로그인</h2>
      <form onSubmit={handleSubmit}>
        <label>아이디: <input type="text" name="userid" required /></label><br /><br />
        <label>비밀번호: <input type="password" name="password" required /></label><br /><br />
        <button type="submit">로그인</button>
      </form>
    </div>
  );
}

function Home() {
  return (
    <div>
      <h2>예약시스템</h2>
      <p>최고의 서비스와 최저가 항공권을 지금 예약해보세요.</p>
    </div>
  );
}
function FlightSearch({ user }) {
  const [flights, setFlights] = useState([]);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [seats, setSeats] = useState([]);
  const [loadingSeats, setLoadingSeats] = useState(false);
  const [seatMap, setSeatMap] = useState({});

  const airports = [
    { name: "서울", code: "ICN" },
    { name: "베이징", code: "PEK" },
    { name: "도쿄", code: "NRT" },
    { name: "하네다", code: "HND" },
    { name: "상하이", code: "PVG" },
    { name: "오사카", code: "KIX" },
    { name: "암스테르담", code: "AMS" },
    { name: "런던", code: "LHR" },
    { name: "파리", code: "CDG" },
    { name: "프랑크푸르트", code: "FRA" },
    { name: "방콕", code: "BKK" },
    { name: "홍콩", code: "HKG" },
    { name: "로마", code: "FCO" },
    { name: "로스앤젤레스", code: "LAX" },
    { name: "뉴욕", code: "JFK" },
    { name: "애틀랜타", code: "ATL" },
    { name: "시카고", code: "ORD" },
    { name: "덴버", code: "DEN" },
    { name: "휴스턴", code: "HOU" },
    { name: "라스베가스", code: "LAS" },
    { name: "시애틀", code: "SEA" },
    { name: "미니애폴리스", code: "MSP" },
    { name: "피닉스", code: "PHX" },
    { name: "샌프란시스코", code: "SFO" },
    { name: "솔트레이크시티", code: "SLC" },
  ];

  const handleSearch = async (e) => {
    e.preventDefault();
    const from = e.target.from.value;
    const to = e.target.to.value;
    const date = e.target.date.value;
    const seatclass = e.target.seatclass.value;

    if (!from || !to || !date || !seatclass) {
    alert('모든 항목을 선택해주세요.');
    return;
    }

    try {
      const res = await fetch(`/api/airplain?from=${from}&to=${to}&date=${date}&seatclass=${seatclass}`, {
        method: 'GET',
        credentials: 'include'
      });

      const data = await res.json();
      setFlights(data);

       if (data.length === 0) {
      alert('검색 결과가 없습니다.');
      setSeatMap({});
      return; // 좌석 병렬 요청 생략
      }
      const seatData = {};
      await Promise.all(
        data.map(async (f) => {
          const datetime = f.DEPARTURE_TIME.replace(' ', 'T');
          const res = await fetch(`/api/seats?flightNo=${f.FLIGHTNO}&datetime=${datetime}`, {
            method: 'GET',
            credentials: 'include'
          });
          const seatResult = await res.json();
          seatResult.sort((a, b) => a.PRICE - b.PRICE);
          seatData[f.FLIGHTNO + datetime] = seatResult;
        })
      );
      setSeatMap(seatData);
    } catch (err) {
      alert('검색 실패');
      console.error(err);
    }
  };

  const handleSelect = async (flight) => {
    setSelectedFlight(flight);
    setLoadingSeats(true);
    setSeats([]);
    try {
      const datetime = flight.DEPARTURE_TIME.replace(' ', 'T');
      const res = await fetch(`/api/seats?flightNo=${flight.FLIGHTNO}&datetime=${datetime}`, {
        method: 'GET',
        credentials: 'include'
      });
      const data = await res.json();
      data.sort((a, b) => a.PRICE - b.PRICE);
      setSeats(data);
    } catch (err) {
      console.error('좌석 불러오기 실패:', err);
    } finally {
      setLoadingSeats(false);
    }
  };

  async function reservation(flightNo, datetime, seatClass, userId) {
    console.log('🧾 예약 파라미터:', { flightNo, datetime, seatClass, userId });

    try {
      const res = await fetch('/api/reserve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ flightNo, datetime, seatClass, userId })
      });

      const data = await res.json();

      if (data.success) {
        alert('✅ 예약이 완료되었습니다!');
      } else {
        alert('❌ 예약 실패: ' + data.message);
      }
    } catch (err) {
      console.error('❌ 서버 오류:', err);
      alert('서버 오류가 발생했습니다.');
    }
  }

  return (
    <div>
      <h2>항공편 검색</h2>
      <form onSubmit={handleSearch}>
        <label>
          출발지:
          <select name="from">
            {airports.map((a, i) => (
              <option key={i} value={a.code}>
                {a.name} ({a.code})
              </option>
            ))}
          </select>
        </label><br /><br />

        <label>
          도착지:
          <select name="to">
            {airports.map((a, i) => (
              <option key={i} value={a.code}>
                {a.name} ({a.code})
              </option>
            ))}
          </select>
        </label><br /><br />

        <label>
          출발일: <input type="date" name="date" />
        </label><br /><br />

        <label>
          좌석등급:
          <select name="seatclass">
            <option value="ECONOMY">ECONOMY</option>
            <option value="BUSINESS">BUSINESS</option>
          </select>
        </label><br /><br />

        <button type="submit">검색</button>
      </form>

      <ul>
        {flights.map((f, i) => {
          const datetime = f.DEPARTURE_TIME.replace(' ', 'T');
          const seatKey = f.FLIGHTNO + datetime;
          const seatList = seatMap[seatKey] || [];
          return (
            <li key={i} style={{ cursor: 'pointer' }} onClick={() => handleSelect(f)}>
              {f.AIRLINE} {f.FLIGHTNO} ({f.DEPARTUREAIRPORT} → {f.ARRIVALAIRPORT})
              {f.DEPARTURE_TIME} ~ {f.ARRIVAL_TIME}
              {seatList.length > 0 && (
                <span style={{ marginLeft: '1rem' }}>
                  {seatList.map((s, idx) => (
                    <span key={idx} style={{ marginRight: '1rem' }}>
                      {s.SEATCLASS}: ${s.PRICE.toLocaleString()}
                    </span>
                  ))}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      {selectedFlight && (
        <div>
          <h3>
            선택한 항공편: {selectedFlight.AIRLINE} {selectedFlight.FLIGHTNO} ({selectedFlight.DEPARTUREAIRPORT} → {selectedFlight.ARRIVALAIRPORT})
            {selectedFlight.DEPARTURE_TIME} ~ {selectedFlight.ARRIVAL_TIME}
          </h3>
          {loadingSeats ? (
            <p>좌석 정보를 불러오는 중...</p>
          ) : seats.length > 0 ? (
            <table border="1">
              <thead>
                <tr>
                  <th>좌석 등급</th>
                  <th>가격 ($)</th>
                  <th>남은 좌석</th>
                  <th>예약</th>
                </tr>
              </thead>
              <tbody>
                {seats.map((seat, idx) => (
                  <tr key={idx}>
                    <td>{seat.SEATCLASS}</td>
                    <td>{seat.PRICE.toLocaleString()}</td>
                    <td>{seat.NO_OF_SEATS}</td>
                    <td>
                      <button onClick={() => reservation(
                        selectedFlight.FLIGHTNO,
                        selectedFlight.DEPARTURE_TIME.replace(' ', 'T'),
                        seat.SEATCLASS,
                        user?.userid
                      )}>예약</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>해당 항공편의 좌석 정보가 없습니다.</p>
          )}
        </div>
      )}
    </div>
  );
}

function Reservations({ user }) {
  const [view, setView] = useState('reserve');
  const [reservations, setReservations] = useState([]);
  const [cancels, setCancels] = useState([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');



  const handleFilter = useCallback(async () => {
  if (!user) return;

  const query = new URLSearchParams();
  if (fromDate) query.append('from', fromDate);
  if (toDate) query.append('to', toDate);

  try {
    if (view === 'reserve') {
      const res = await fetch(`/api/reservations/${user.userid}?${query}`, { credentials: 'include' });
      const data = await res.json();
      setReservations(data);
    } else {
      const res = await fetch(`/api/cancels/${user.userid}?${query}`, { credentials: 'include' });
      const data = await res.json();
      setCancels(data);
    }
  } catch (err) {
    alert('조회 실패');
    console.error(err);
  }
}, [user, fromDate, toDate, view]);

useEffect(() => {
  if (user) handleFilter();
}, [user, handleFilter]); // ⬅️ 여기에 handleFilter 추가

  if (!user) return <p>로그인 후 확인 가능합니다.</p>;

  return (
    <div>
      <h2>나의 항공권 내역</h2>

      <div style={{ marginBottom: '1rem' }}>
        <button onClick={() => setView('reserve')} disabled={view === 'reserve'}>예약 내역</button>
        <button onClick={() => setView('cancel')} disabled={view === 'cancel'} style={{ marginLeft: '1rem' }}>취소 내역</button>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label>시작일: <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} /></label>
        <label style={{ marginLeft: '1rem' }}>종료일: <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} /></label>
        <button onClick={handleFilter} style={{ marginLeft: '1rem' }}>조회</button>
      </div>

      {view === 'reserve' ? (
        reservations.length === 0 ? <p>예약 내역이 없습니다.</p> : (
          <table border="1">
            <thead>
              <tr>
                <th>항공사</th>
                <th>항공편</th>
                <th>출발지 → 도착지</th>
                <th>출발시각</th>
                <th>좌석등급</th>
                <th>결제금액</th>
                <th>예약일시</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((r, i) => (
                <tr key={i}>
                  <td>{r.AIRLINE}</td>
                  <td>{r.FLIGHTNO}</td>
                  <td>{r.DEPARTUREAIRPORT} → {r.ARRIVALAIRPORT}</td>
                  <td>{r.DEPARTUREDATETIME}</td>
                  <td>{r.SEATCLASS}</td>
                  <td>${r.PAYMENT.toLocaleString()}</td>
                  <td>{r.RESERVEDATETIME}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      ) : (
        cancels.length === 0 ? <p>취소 내역이 없습니다.</p> : (
          <table border="1">
            <thead>
              <tr>
                <th>항공사</th>
                <th>항공편</th>
                <th>출발지 → 도착지</th>
                <th>출발시각</th>
                <th>도착시각</th>
                <th>환불금액</th>
                <th>취소일시</th>
              </tr>
            </thead>
            <tbody>
              {cancels.map((c, i) => (
                <tr key={i}>
                  <td>{c.AIRLINE}</td>
                  <td>{c.FLIGHTNO}</td>
                  <td>{c.DEPARTUREAIRPORT} → {c.ARRIVALAIRPORT}</td>
                  <td>{c.DEPARTUREDATETIME}</td>
                  <td>{c.ARRIVALDATETIME}</td>
                  <td>${c.REFUND.toLocaleString()}</td>
                  <td>{c.CANCELDATETIME}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      )}
    </div>
  );
}

function Admin() {
  const [stats, setStats] = useState([]);
  const [windowStats, setWindowStats] = useState([]);

    useEffect(() => {
    fetch('/api/admin/stats')
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error('📉 통계 조회 오류:', err));

    fetch('/api/admin/window-stats')
      .then(res => res.json())
      .then(data => setWindowStats(data))
      .catch(err => console.error('📈 윈도우 통계 오류:', err));
  }, []);

  return (
    <div>
      <h2>📊 관리자 통계 대시보드</h2>
      <h3>항공편별 총 예약 수 (GROUP BY)</h3>
      <table border="1">
        <thead>
          <tr>
            <th>항공사</th>
            <th>항공편</th>
            <th>예약 수</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((s, i) => (
          <tr key={i}>
            <td>{s.AIRLINE}</td>
            <td>{s.FLIGHTNO}</td>
            <td>{s.COUNT}</td>
          </tr>
        ))}
        </tbody>
      </table>


      <h3>누적 예약 순위 (윈도우 함수)</h3>
      <table border="1">
        <thead>
          <tr>
            <th>고객</th>
            <th>총 결제금액</th>
            <th>순위</th>
          </tr>
        </thead>
        <tbody>
        {windowStats.map((s, i) => (
          <tr key={i}>
            <td>{s.cno}</td>
            <td>${Number(s.total ?? 0).toLocaleString()}</td>
            <td>{s.rank}</td>
          </tr>
        ))}
      </tbody>
      </table>
    </div>
  );
}

function Unauthorized() {
  return (
    <div>
      <h2>🚫 접근 불가</h2>
      <p>이 페이지는 관리자만 접근할 수 있습니다.</p>
    </div>
  );
}

export default App;

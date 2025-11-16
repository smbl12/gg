// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import "./css/Login.css";
// import axios from 'axios';

// export default function Login() {
//   const navigate = useNavigate();

//   const [userId, setUserId] = useState("");
//   const [password, setPassword] = useState("");

//   const handleLogin = async () => {
//     if (!userId || !password) {
//       alert("아이디와 비밀번호를 모두 입력해주세요.");
//       return;
//     }

//     try {
//       const apiUrl = 'http://localhost:8080/api/v1/auth/login';
//       const requestData = {
//         userId: userId,
//         password: password
//       };

//       const response = await axios.post(apiUrl, requestData);

//       console.log("로그인 성공:", response.data);
//       alert(`${userId}님, 환영합니다!`);
      
//       // JWT 토큰 등을 localStorage나 쿠키에 저장하는 로직
//       // localStorage.setItem('token', response.data.token);

//       navigate("/");

//     } catch (error) {
//       console.error("로그인 실패:", error);
//       alert("아이디 또는 비밀번호가 일치하지 않습니다.");
//     }
//   };

//   // 🔽 아이디/비밀번호 찾기 페이지로 이동하는 함수
//   const handleFind = () => {
//     navigate("/find");
//   };

//   // 🔽 게스트 모드로 이동하는 함수 (추가)
//   const handleGuestLogin = () => {
//     // 게스트 모드 로직
//     alert("게스트 모드로 접속합니다.");
//     navigate("/");
//   };

//   return (
//     <div className="login-container">
//       <h2>로그인</h2>

//       <input
//         type="text"
//         placeholder="아이디"
//         value={userId}
//         onChange={(e) => setUserId(e.target.value)}
//       />
//       <input
//         type="password"
//         placeholder="비밀번호"
//         value={password}
//         onChange={(e) => setPassword(e.target.value)}
//       />

//       <button className="primary-btn" onClick={handleLogin}>로그인</button>

//       <div className="link-group">
//         <span className="link-text" onClick={() => navigate("/signup")}>
//           회원가입
//         </span>
//         <span 
//           className="link-text" 
//           onClick={handleFind} // 🔽 수정된 부분: onClick 이벤트 추가
//         >
//           아이디/비밀번호 찾기
//         </span>
//         <span 
//           className="link-text"
//           onClick={handleGuestLogin} // 🔽 수정된 부분: onClick 이벤트 추가
//         >
//           게스트 모드
//         </span>
//       </div>
//     </div>
//   );
// }

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./css/Login.css";
import axios from 'axios';

export default function Login() {
  const navigate = useNavigate();

  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");

  // 기존 로그인 로직 (백엔드 통신)
  const handleLogin = async () => {
    // ... 기존 코드 유지 ...
  };

  // 🔽 모의 로그인 함수 추가
  const mockLogin = () => {
    // 1. localStorage에 가짜 토큰 저장
    localStorage.setItem('token', 'mock-token-123');
    localStorage.setItem('userId', 'guestUser'); // 사용자 ID도 저장 가능

    // 2. 로그인 성공 메시지 표시
    alert("모의 로그인되었습니다!");

    // 3. 메인 페이지로 이동
    navigate("/");
  };

  // 🔽 로그아웃 함수 추가 (테스트용)
  const handleLogout = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      alert("로그아웃되었습니다.");
      navigate("/login");
  };

  return (
    <div className="login-container">
      <h2>로그인</h2>

      <input
        type="text"
        placeholder="아이디"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
      />
      <input
        type="password"
        placeholder="비밀번호"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button className="primary-btn" onClick={handleLogin}>로그인</button>
      
      {/* 🔽 모의 로그인 버튼 추가 */}
      <button className="primary-btn mock-btn" onClick={mockLogin}>
          모의 로그인 (백엔드 없이)
      </button>

      <div className="link-group">
        <span className="link-text" onClick={() => navigate("/signup")}>
          회원가입
        </span>
        <span 
          className="link-text" 
          onClick={() => navigate("/find")}
        >
          아이디/비밀번호 찾기
        </span>
        <span 
          className="link-text"
          onClick={handleLogout} // 🔽 로그아웃 버튼으로 활용
        >
          로그아웃
        </span>
      </div>
    </div>
  );
}
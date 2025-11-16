import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./css/Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();

  // 로그인 상태를 관리하는 state.
  // TODO: 실제 앱에서는 Context API, Redux 등을 사용하여 로그인 상태를 전역으로 관리해야 합니다.
  const [isLoggedIn, setIsLoggedIn] = useState(false); 
  const username = "사용자"; // 실제로는 로그인 시 서버로부터 받아온 사용자 이름을 사용합니다.

  // 로그아웃 처리 함수
  const handleLogout = () => {
    setIsLoggedIn(false);
    // TODO: 실제 로그아웃 로직 (토큰 삭제 등)을 추가해야 합니다.
    alert("로그아웃 되었습니다.");
    navigate("/");
  };

  return (
    <nav className="navbar">
      <h1 className="navbar-title" onClick={() => navigate("/")}>
        FunRec
      </h1>

      <div className="nav-button-group">
        {isLoggedIn ? (
          // --- 로그인 후 UI ---
          <>
            <span className="welcome-message">{username}님 안녕하세요!</span>
            <button className="nav-btn profile" onClick={() => navigate("/profile")}>
              정보 수정
            </button>
            <button className="nav-btn logout" onClick={handleLogout}>
              로그아웃
            </button>
          </>
        ) : (
          // --- 로그인 전 UI ---
          <>
            <button className="nav-btn login" onClick={() => navigate("/login")}>
              로그인
            </button>
            <button className="nav-btn signup" onClick={() => navigate("/signup")}>
              회원가입
            </button>
          </>
        )}
      </div>
    </nav>
  );
}


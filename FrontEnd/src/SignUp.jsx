import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./css/SignUp.css";
import axios from 'axios'; // axios import

export default function SignUp() {
  const navigate = useNavigate();

  // 입력 필드별 상태 관리
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [email, setEmail] = useState("");
  const [authCode, setAuthCode] = useState("");

  // 상태 메시지 및 유효성 관리
  const [idCheckMessage, setIdCheckMessage] = useState("");
  const [isIdAvailable, setIsIdAvailable] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");

  // 아이디 중복 확인
  const handleIdCheck = async () => {
    if (!userId) {
      alert("아이디를 입력해주세요.");
      return;
    }
    try {
      // const response = await axios.post('/api/v1/auth/id-check', { userId });
      // if (response.data.isAvailable) {
      //   setIdCheckMessage("사용 가능한 아이디입니다.");
      //   setIsIdAvailable(true);
      // }
      // 임시 코드
      setIdCheckMessage("사용 가능한 아이디입니다.");
      setIsIdAvailable(true);

    } catch (error) {
      setIdCheckMessage("이미 사용 중인 아이디입니다.");
      setIsIdAvailable(false);
    }
  };

  // 이메일 인증코드 발송
  const handleSendAuthCode = () => {
    if (!email) {
      alert("이메일을 입력해주세요.");
      return;
    }
    alert(`${email}으로 인증코드를 발송했습니다. (백엔드 연동 필요)`);
    // axios.post('/api/v1/auth/send-email', { email });
  };

  // 비밀번호 일치 확인
  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    if (confirmPassword && newPassword !== confirmPassword) {
      setPasswordMessage("비밀번호가 일치하지 않습니다.");
    } else {
      setPasswordMessage("");
    }
  };

  const handleConfirmPasswordChange = (e) => {
    const newConfirmPassword = e.target.value;
    setConfirmPassword(newConfirmPassword);
    if (password !== newConfirmPassword) {
      setPasswordMessage("비밀번호가 일치하지 않습니다.");
    } else {
      setPasswordMessage("비밀번호가 일치합니다.");
    }
  };


  return (
    <div className="signup-container">
      <h2>회원가입</h2>

      {/* 아이디 입력 + 중복 확인 버튼 그룹 */}
      <div className="input-group">
        <input
          type="text"
          placeholder="아이디"
          value={userId}
          onChange={(e) => {
            setUserId(e.target.value);
            setIsIdAvailable(false); // 아이디 수정 시 중복 확인 리셋
            setIdCheckMessage("");
          }}
        />
        <button className="check-btn" onClick={handleIdCheck}>중복 확인</button>
      </div>
      {idCheckMessage && <span className="message">{idCheckMessage}</span>}


      <input
        type="password"
        placeholder="비밀번호"
        value={password}
        onChange={handlePasswordChange}
      />
      <input
        type="password"
        placeholder="비밀번호 확인"
        value={confirmPassword}
        onChange={handleConfirmPasswordChange}
      />
      {passwordMessage && <span className="message">{passwordMessage}</span>}

      {/* 이메일 입력 + 인증 버튼 그룹 */}
      <div className="input-group">
        <input
          type="email"
          placeholder="이메일"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button className="check-btn" onClick={handleSendAuthCode}>인증코드 발송</button>
      </div>
      <input
        type="text"
        placeholder="인증코드 6자리"
        value={authCode}
        onChange={(e) => setAuthCode(e.target.value)}
      />

      <button className="primary-btn">회원가입</button>

      <div className="link-group">
        <span className="link-text" onClick={() => navigate("/login")}>
          로그인
        </span>
        <span className="link-text">게스트 모드</span>
      </div>
    </div>
  );
}

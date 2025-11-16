import React, { useState } from 'react';
import axios from 'axios';
import './css/FindData.css'; // 기존에 작성된 CSS 파일을 그대로 사용합니다.

const FindPage = () => {
    // 탭 상태를 관리
    const [activeTab, setActiveTab] = useState('find-id');
    // 입력 필드 상태를 관리
    const [idEmail, setIdEmail] = useState('');
    const [pwEmail, setPwEmail] = useState('');

    // 백엔드 API 엔드포인트
    const API_BASE_URL = 'http://localhost:8080/api/auth';

    // 아이디 찾기 핸들러
    const handleFindId = async () => {
        if (!idEmail) {
            alert('이메일 주소를 입력해주세요.');
            return;
        }

        try {
            const response = await axios.post(`${API_BASE_URL}/find-id`, { email: idEmail });
            alert(response.data.message);
        } catch (error) {
            console.error('아이디 찾기 실패:', error);
            if (error.response) {
                alert(error.response.data.message || '아이디 찾기에 실패했습니다. 다시 시도해주세요.');
            } else {
                alert('서버와 통신할 수 없습니다. 네트워크 상태를 확인해주세요.');
            }
        }
    };

    // 비밀번호 찾기 핸들러
    const handleFindPw = async () => {
        if (!pwEmail) {
            alert('이메일 주소를 입력해주세요.');
            return;
        }

        try {
            const response = await axios.post(`${API_BASE_URL}/find-password`, { email: pwEmail });
            alert(response.data.message);
        } catch (error) {
            console.error('비밀번호 찾기 실패:', error);
            if (error.response) {
                alert(error.response.data.message || '비밀번호 찾기에 실패했습니다. 다시 시도해주세요.');
            } else {
                alert('서버와 통신할 수 없습니다. 네트워크 상태를 확인해주세요.');
            }
        }
    };

    return (
        <div className="find-container">
            <h2>아이디 / 비밀번호 찾기</h2>

            {/* 탭 메뉴 */}
            <div className="tab-menu">
                <button
                    className={`tab-btn ${activeTab === 'find-id' ? 'active' : ''}`}
                    onClick={() => setActiveTab('find-id')}
                >
                    아이디 찾기
                </button>
                <button
                    className={`tab-btn ${activeTab === 'find-pw' ? 'active' : ''}`}
                    onClick={() => setActiveTab('find-pw')}
                >
                    비밀번호 찾기
                </button>
            </div>

            {/* 아이디 찾기 섹션 */}
            {activeTab === 'find-id' && (
                <div id="find-id" className="tab-content active">
                    <p>가입 시 등록한 이메일 주소를 입력하시면<br />해당 이메일로 아이디를 보내드립니다.</p>
                    <input
                        type="email"
                        placeholder="이메일 주소 입력"
                        value={idEmail}
                        onChange={(e) => setIdEmail(e.target.value)}
                    />
                    <button className="primary-btn" onClick={handleFindId}>아이디 찾기</button>
                </div>
            )}

            {/* 비밀번호 찾기 섹션 */}
            {activeTab === 'find-pw' && (
                <div id="find-pw" className="tab-content active">
                    <p>가입 시 등록한 이메일 주소를 입력하시면<br />해당 이메일로 임시 비밀번호를 보내드립니다.</p>
                    <input
                        type="email"
                        placeholder="이메일 주소 입력"
                        value={pwEmail}
                        onChange={(e) => setPwEmail(e.target.value)}
                    />
                    <button className="primary-btn" onClick={handleFindPw}>비밀번호 찾기</button>
                </div>
            )}

            <div className="link-group">
                <a href="/login" className="link-text">로그인 페이지로 돌아가기</a>
            </div>
        </div>
    );
};

export default FindPage;
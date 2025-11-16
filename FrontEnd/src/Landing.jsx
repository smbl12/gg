import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import CreateRoom from "./CreateRoom";
import "./css/Landing.css";

// 🆕 1. 방 참가 모달 컴포넌트
const JoinRoomModal = ({ onClose }) => {
    const navigate = useNavigate();
    const [code, setCode] = useState('');

    const handleJoin = () => {
        if (code) {
            alert(`방 코드 ${code}로 접속을 시도합니다.`);
            // 🚨 실제로는 서버에 접속 요청을 보냅니다.
            navigate(`/room/${code}`); 
        } else {
            alert('방 코드를 입력해주세요.');
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content choice-modal-content" onClick={e => e.stopPropagation()}>
                <button className="close-btn" onClick={onClose}>&times;</button>
                <h2>방 코드 입력</h2>
                <p>참가할 방의 코드를 입력해주세요.</p>
                
                {/* 🚨 수정: 입력과 버튼을 감싸는 컨테이너 추가 */}
                <div className="join-form-group"> 
                    <input 
                        type="text" 
                        placeholder="방 코드를 입력하세요 (예: F1F9IPB9PG)" 
                        value={code} 
                        onChange={(e) => setCode(e.target.value)} 
                        className="join-input"
                    />
                    <button className="primary-btn" onClick={handleJoin}>참가하기</button>
                </div>
            </div>
        </div>
    );
};

// 🆕 2. 생성/참가 선택 모달 컴포넌트
const ChoiceModal = ({ onClose, onSelectCreate, onSelectJoin }) => {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content choice-modal-content" onClick={e => e.stopPropagation()}>
                <h2>레크리에이션 모드 선택</h2>
                <div className="choice-button-group">
                    <button className="create-choice-btn" onClick={onSelectCreate}>방 생성</button>
                    <button className="join-choice-btn" onClick={onSelectJoin}>방 참가</button>
                </div>
            </div>
        </div>
    );
};


export default function Landing() {
    const navigate = useNavigate();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isChoiceModalOpen, setIsChoiceModalOpen] = useState(false);
    const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);

    const handleRecreationClick = () => {
        const token = localStorage.getItem("token"); 

        if (token) {
            setIsChoiceModalOpen(true);
        } else {
            alert("로그인이 필요합니다.");
            navigate("/login");
        }
    };

    const handleOnlineClick = () => {
        alert("온라인 모드는 현재 준비 중입니다.");
    };

    return (
        <div className="landing-container">
            <button className="landing-button" onClick={handleRecreationClick}>
                <div className="button-image"></div>
                <span className="button-text">레크레이션 모드</span>
            </button>
            
            <button className="landing-button" onClick={handleOnlineClick}>
                <div className="button-image"></div>
                <span className="button-text">온라인 모드</span>
            </button>

            {isChoiceModalOpen && (
                <ChoiceModal 
                    onClose={() => setIsChoiceModalOpen(false)}
                    onSelectCreate={() => { setIsChoiceModalOpen(false); setIsCreateModalOpen(true); }}
                    onSelectJoin={() => { setIsChoiceModalOpen(false); setIsJoinModalOpen(true); }}
                />
            )}
            
            {isCreateModalOpen && <CreateRoom onClose={() => setIsCreateModalOpen(false)} />}
            
            {isJoinModalOpen && <JoinRoomModal onClose={() => setIsJoinModalOpen(false)} />}
        </div>
    );
}
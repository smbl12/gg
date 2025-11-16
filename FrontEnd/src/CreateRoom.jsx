import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './css/CreateRoom.css';

export default function CreateRoom({ onClose }) {
  const navigate = useNavigate();
  const [recreationName, setRecreationName] = useState('');
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [roomCode, setRoomCode] = useState('');

  const generateRandomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    const length = Math.floor(Math.random() * 5) + 8;
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  useEffect(() => {
    setRoomCode(generateRandomCode());
  }, []);

  const handleCreateRoom = () => {
    if (!recreationName) {
      alert("레크리에이션 이름을 입력해주세요.");
      return;
    }
    
    // 🚨 수정: roomTitle, maxPlayers, roomCode 모두 state에 포함하여 전달
    navigate(`/room/${roomCode}`, { 
      state: { 
        roomTitle: recreationName, 
        maxPlayers: maxPlayers,
        roomCode: roomCode // ⬅️ 방 코드 전달
      } 
    });
    onClose();
  };

  const handleModalClick = e => e.stopPropagation();

  // 2팀부터 11팀까지 옵션 생성
  const playerOptions = Array.from({ length: 10 }, (_, i) => i + 2);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={handleModalClick}>
        <button className="close-btn" onClick={onClose}>&times;</button>
        <h2>레크리에이션 방 만들기</h2>
        
        <div className="form-group">
          <label>레크리에이션 이름</label>
          <input 
            type="text" 
            placeholder="예: **학교 ~ 레크레이션"
            value={recreationName}
            onChange={e => setRecreationName(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>최대 인원</label>
          <select 
            value={maxPlayers}
            onChange={e => setMaxPlayers(Number(e.target.value))}
          >
            {playerOptions.map(num => (
              <option key={num} value={num}>{num}팀</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>방 코드 (자동 생성)</label>
          <div className="room-code-display">
            {roomCode}
          </div>
        </div>
        
        <button className="create-btn" onClick={handleCreateRoom}>방 만들기</button>
      </div>
    </div>
  );
}
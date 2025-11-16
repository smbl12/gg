import React, { useState, useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import RoomSetting from "./RoomSetting";
import "./css/Room.css";

// 🆕 컴포넌트 외부에 Mock 데이터 선언 (서버 상태 시뮬레이션)
const MOCK_PLAYERS_DATA = [
  { id: "host123", nickname: "방장", isHost: true, isGuest: false },
  { id: "user02", nickname: "김코딩", isHost: false, isGuest: false },
  { id: "guest01", nickname: "게스트1", isHost: false, isGuest: true },
  { id: "guest03", nickname: "게스트3", isHost: false, isGuest: true },
];

const CrownIcon = () => (
    <svg className="crown-icon" viewBox="0 0 24 24" fill="gold" xmlns="http://www.w3.org/2000/svg">
        <path d="M21.9999 8.00001C21.9999 7.00001 21.0001 7.00001 20.0001 7.00001C19.0001 7.00001 18.0001 8.00001 17.0001 8.00001C16.0001 8.00001 15.0001 7.00001 14.0001 7.00001C13.0001 7.00001 12.0001 8.00001 11.0001 8.00001C10.0001 8.00001 9.0001 7.00001 8.0001 7.00001C7.0001 7.00001 6.0001 8.00001 5.0001 8.00001C4.0001 8.00001 3.0001 7.00001 2.0001 7.00001V5.00001C2.0001 4.44772 2.44772 4.00001 3.00001 4.00001H21.0001C21.5523 4.00001 22.0001 4.44772 22.0001 5.00001V8.00001H21.9999ZM12.0001 18L10.0001 16H8.0001L6.0001 18H4.0001C3.44772 18 3.00001 17.5523 3.00001 17V9.00001H21.0001V17C21.0001 17.5523 20.5523 18 20.0001 18H18.0001L16.0001 16H14.0001L12.0001 18Z" stroke="#34495e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);


export default function Room() {
  // 🚨 수정: useParams()에서 roomCode를 직접 구조 분해 할당합니다.
  const { roomCode } = useParams(); 
  
  const location = useLocation();
  const [players, setPlayers] = useState([]);
  const [isHost, setIsHost] = useState(false);
  const [myInfo, setMyInfo] = useState({ id: "", isGuest: false });
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);
  const [roomTitle] = useState(location.state?.roomTitle || "예시 레크리에이션 방");
  const [maxPlayers, setMaxPlayers] = useState(location.state?.maxPlayers || 11);
  // 🚨 수정: location.state 또는 URL params에서 방 코드를 가져옵니다.
  const [displayedRoomCode] = useState(location.state?.roomCode || roomCode || "ABCD123EFGH"); 

  useEffect(() => {
    const hostPlayer = MOCK_PLAYERS_DATA.find(p => p.isHost);
    const otherPlayers = MOCK_PLAYERS_DATA.filter(p => !p.isHost);

    const playersWithTeams = otherPlayers.map((player, index) => {
        const teamNumber = player.team || `${index + 1}조`;
        const teamName = player.teamName || player.nickname;
        return {
            ...player,
            team: teamNumber,
            teamName: teamName
        };
    });

    const finalPlayers = hostPlayer ? [{...hostPlayer, team: "방장", teamName: "방장"}, ...playersWithTeams] : playersWithTeams;
    setPlayers(finalPlayers);

    const currentUserId = "host123";
    const currentUser = finalPlayers.find(p => p.id === currentUserId);
    if (currentUser) {
      setMyInfo({ id: currentUser.id, isGuest: currentUser.isGuest });
      setIsHost(currentUser.isHost);
    }
  }, [roomCode]);

  const openEditModal = (player) => {
    setEditingPlayer(player);
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditingPlayer(null);
  };
  
  const handleEdit = (id, newTeamName) => {
    const updatedPlayers = players.map(player => 
        player.id === id ? { ...player, teamName: newTeamName } : player
    );
    setPlayers(updatedPlayers);
    const playerToUpdate = MOCK_PLAYERS_DATA.find(p => p.id === id);
    if (playerToUpdate) {
      playerToUpdate.teamName = newTeamName;
    }
    console.log(`${id}의 조 이름이 ${newTeamName}으로 변경되었습니다.`);
    alert("조 이름이 성공적으로 변경되었습니다.");
    closeEditModal();
  };

  const handleKick = (id) => {
    const playerToKick = players.find(p => p.id === id);
    const confirmation = window.confirm(`정말로 ${playerToKick.teamName}을(를) 강퇴하시겠습니까?`);
    
    if (confirmation) {
      const remainingPlayers = players.filter(player => player.id !== id);
      setPlayers(remainingPlayers);
      const playerIndex = MOCK_PLAYERS_DATA.findIndex(p => p.id === id);
      if (playerIndex > -1) {
        MOCK_PLAYERS_DATA.splice(playerIndex, 1);
      }
      console.log(`${id}를 강퇴합니다.`);
      alert("플레이어를 강퇴했습니다.");
    }
    closeEditModal();
  };

  const renderPlayerCards = () => {
    const cards = [];
    const hostCount = players.filter(p => p.isHost).length;
    const participantCount = players.length - hostCount;

    players.forEach(player => {
      const isMe = player.id === myInfo.id;
      const canEdit = isHost || player.isGuest;
      const canKick = isHost && !player.isHost;

      const displayName = player.isHost ? player.nickname : `${player.teamName}(${player.team})`;

      cards.push(
        <div key={player.id} className={`player-card ${player.isHost ? "is-host" : ""} ${isMe ? "is-me" : ""}`}>
          {player.isHost && <CrownIcon />}
          <div className="profile-image"></div>
          <div className="player-info">
            <span className="player-nickname">{displayName}</span>
            <div className="player-actions">
              {canEdit && (
                <button
                  className="edit-profile-btn hover-effect"
                  onClick={() => openEditModal(player)}
                >
                  수정
                </button>
              )}
              {canKick && (
                <button
                  className="kick-btn hover-effect"
                  onClick={() => handleKick(player.id)}
                >
                  강퇴
                </button>
              )}
            </div>
          </div>
        </div>
      );
    });

    for (let i = participantCount; i < maxPlayers; i++) {
        cards.push(
            <div key={`empty-${i}`} className="player-card empty">
                <span className="player-empty-placeholder">&nbsp;</span>
            </div>
        );
    }
    
    const totalSlots = 12; // 총 12개 슬롯 (방장 1 + 최대 팀 11)
    const currentRenderedCards = cards.length;
    for (let i = currentRenderedCards; i < totalSlots; i++) {
        cards.push(
            <div key={`unavailable-${i}`} className="player-card unavailable">
                <span className="player-empty-placeholder">X</span>
            </div>
        );
    }

    return cards;
  };

  return (
    <div className="room-container">
      <div className="room-content">
        <div className="players-section">
          <h3>참여 플레이어 ({players.length - (isHost ? 1 : 0)}/{maxPlayers})</h3>
          <div className="player-grid">
            {renderPlayerCards()}
          </div>
        </div>
        
        <div className="settings-section">
          {isHost ? (
            <RoomSetting
              playersCount={players.length - 1}
              isHost={isHost}
              roomTitle={roomTitle}
              maxPlayers={maxPlayers}
              onMaxPlayersChange={setMaxPlayers}
              players={players}
              roomCode={displayedRoomCode}
            />
          ) : (
            <div className="guest-info">
              <h3>방 설정</h3>
              <p>방장만 방 설정을 변경할 수 있습니다.</p>
            </div>
          )}
        </div>
      </div>
      {isEditModalOpen && (
        <EditProfileModal
          player={editingPlayer}
          onClose={closeEditModal}
          onSave={handleEdit}
        />
      )}
    </div>
  );
}

const EditProfileModal = ({ player, onClose, onSave }) => {
  const [newTeamName, setNewTeamName] = useState(player.teamName);

  const handleSave = () => {
    onSave(player.id, newTeamName);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>&times;</button>
        <h3>조 이름 수정</h3>
        
        <div className="form-group">
            <label>닉네임</label>
            <div className="read-only-info">{player.nickname}</div>
        </div>

        <div className="form-group">
            <label>조 이름</label>
            <input
                type="text"
                value={newTeamName}
                onChange={e => setNewTeamName(e.target.value)}
                placeholder="조 이름을 입력하세요"
            />
        </div>
        
        <button onClick={handleSave}>저장</button>
      </div>
    </div>
  );
};
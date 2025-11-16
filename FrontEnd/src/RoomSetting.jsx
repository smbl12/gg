import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MinigameDetail from "./MinigameDetail";
import LeaderBoard from "./LeaderBoard"; 
import "./css/RoomSetting.css";

// 🚨 수정: MINIGAME_OPTIONS의 path를 동적 roomCode를 포함하는 형태로 수정
const MINIGAME_OPTIONS = [
    { id: 'song', name: '노래 맞추기 게임', path: '/room/:roomCode/game/song-rec' },
    { id: 'write', name: '단어 빠르게 입력하기 게임', path: '/room/:roomCode/game/speedwrite' },
    { id: 'quiz', name: '스피드 퀴즈 게임', path: '/room/:roomCode/game/speedQuiz' },
    { id: 'character', name: '캐릭터 맞추기 게임', path: '/room/:roomCode/game/character' },
    { id: 'draw', name: '당첨자/벌칙자 뽑기 게임', path: '/room/:roomCode/game/draw' },
    { id: 'treasure', name: '보물 찾기 게임', path: '/room/:roomCode/game/treasure' },
];


export default function RoomSetting({ playersCount, isHost, roomTitle, maxPlayers, onMaxPlayersChange, players, roomCode }) {
    const navigate = useNavigate();
    const [activeSection, setActiveSection] = useState('basic');
    const [isMinigameModalOpen, setIsMinigameModalOpen] = useState(false); 
    const [selectedGame, setSelectedGame] = useState(MINIGAME_OPTIONS[0]); 

    
    const playerOptions = Array.from({ length: 10 }, (_, i) => i + 2);

    // 🚨 오류 수정: players prop이 유효한지 확인 후 데이터 생성
    const getLeaderboardData = () => {
        if (!players || players.length === 0) {
            return [];
        }

        const activeTeams = players.filter(p => !p.isHost);
        
        const processedTeams = activeTeams.map((p, index) => ({
            id: p.id,
            isHost: p.isHost,
            teamName: p.teamName || p.nickname || p.team,
            currentScore: 0, 
            totalScore: 0,   
        }));
        
        return processedTeams; 
    };

    const handleEndRecreation = () => {
        const isConfirmed = window.confirm("레크리에이션을 종료하시겠습니까? 모든 참가자가 방에서 나가게 됩니다.");
        if (isConfirmed) {
            alert("레크리에이션이 종료되었습니다.");
            navigate("/");
        }
    };
    
    // 🚨 핵심 수정: '게임 시작' 버튼은 선택된 게임 페이지로 바로 이동
    const handleStartGame = () => {
        const game = selectedGame;
        if (!game) {
            alert("게임을 선택해주세요.");
            return;
        }
        
        // 🚨 수정: 동적 경로에 현재 roomCode를 삽입하여 navigate
        const gamePath = game.path.replace(':roomCode', roomCode);

        navigate(gamePath, { 
            state: { 
                gameType: game.id,
                initialTeams: players.filter(p => !p.isHost), // Host 제외한 팀 목록
                roomTitle: roomTitle,
                maxPlayers: maxPlayers,
                roomCode: roomCode, // 🚨 roomCode 전달
            } 
        });
    };
    
    // 🆕 MinigameDetail에서 게임 종류 선택 시 호출 (RoomSetting 상태 업데이트)
    const handleMinigameSelect = (gameId) => {
        const game = MINIGAME_OPTIONS.find(g => g.id === gameId);
        if (game) {
             setSelectedGame(game); // 🚨 FIX: 선택된 게임 상태 업데이트
        }
        setIsMinigameModalOpen(false); // 🚨 FIX: 모달 닫기
    };


    return (
        <div className="room-setting-container">
            <h3>방 설정</h3>
            
            <div className="settings-accordion">
                {/* 1. 방 기본 설정 Section (게임 종류 선택 추가) */}
                <div className={`setting-section ${activeSection === 'basic' ? 'active' : ''}`}>
                    <div 
                        className={`setting-header ${activeSection === 'basic' ? 'active' : ''}`}
                        onClick={() => setActiveSection('basic')}
                    >
                        <h4>방 기본 설정</h4>
                    </div>
                    <div className="setting-content-wrapper">
                        <div className="setting-content">
                            <div className="setting-group">
                                <label>방 제목</label>
                                <div className="room-title-display">{roomTitle}</div>
                            </div>
                            
                            {/* 🆕 미니게임 종류 선택 (선택 버튼 역할만 함) */}
                            <div className="setting-group">
                                <label>선택된 미니게임</label>
                                <div className="room-title-display" 
                                     style={{cursor: 'pointer'}} 
                                     onClick={() => setIsMinigameModalOpen(true)} // 🚨 모달 열기
                                >
                                    {selectedGame.name} (클릭하여 변경)
                                </div>
                            </div>
                            
                            <div className="setting-group">
                                <label>참여 인원</label>
                                {isHost ? (
                                    <div className="player-count-input">
                                        <span>{playersCount}팀&nbsp;/</span>
                                        <select
                                            value={maxPlayers}
                                            onChange={(e) => onMaxPlayersChange(Number(e.target.value))}
                                            className="max-players-select"
                                        >
                                            {playerOptions.map(num => (
                                                <option key={num} value={num}>{num}팀</option>
                                            ))}
                                        </select>
                                    </div>
                                ) : (
                                    <div className="player-count">{playersCount}팀&nbsp;/ {maxPlayers}팀</div>
                                )}
                            </div>
                            <div className="setting-group">
                                <label>방 코드</label>
                                <div className="room-code">{roomCode}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. 리더보드 Section (유지) */}
                <div className={`setting-section ${activeSection === 'leaderboard' ? 'active' : ''}`}>
                    <div 
                        className={`setting-header ${activeSection === 'leaderboard' ? 'active' : ''}`}
                        onClick={() => setActiveSection('leaderboard')}
                    >
                        <h4>리더보드</h4>
                    </div>
                    <div className="setting-content-wrapper">
                        <div className="setting-content">
                            {getLeaderboardData().length > 0 ? (
                                // 🚨 복구: 리더보드 UI JSX 직접 작성
                                <div className="leaderboard-preview-container">
                                    <LeaderBoard 
                                        teams={getLeaderboardData()} 
                                        isHost={false} 
                                        roomCode={roomCode} // ✅ (요청 사항) roomCode 전달
                                    />
                                </div>
                            ) : (
                                <p>게임에 참여하는 플레이어가 없습니다.</p>
                            )}
                        </div>
                    </div>
                </div>
                
            </div>
            
            <div className="button-group">
                <button 
                    className="start-btn hover-effect" 
                    onClick={handleStartGame} // 🚨 수정: 페이지 이동 함수 호출
                >
                    게임 시작
                </button>
                <button 
                    className="end-recreation-btn hover-effect"
                    onClick={handleEndRecreation}
                >
                    레크리에이션 종료
                </button>
            </div>
            
            {/* 🆕 미니게임 설정 모달 렌더링 */}
            {isMinigameModalOpen && (
                <MinigameDetail 
                    onClose={() => setIsMinigameModalOpen(false)}
                    onSelect={handleMinigameSelect} // 🚨 FIX: 게임 선택 후 RoomSetting 상태 업데이트 및 모달 닫기
                    initialGame={selectedGame}
                />
            )}
        </div>
    );
}
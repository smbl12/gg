import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import LeaderBoard from './LeaderBoard';
import './css/SpeedWrite.css'; 

// 🆕 API 기본 URL 설정 (Mocking)
const API_BASE_URL = 'http://localhost:8080/api/game/speedwrite';

// 🆕 설정 옵션 상수
const THEME_OPTIONS = ['전체', '동물', '음식', '간식', '물건', '지명']; 
const QUESTION_OPTIONS = [10, 15, 20, 25, 30];
const DIFFICULTY_OPTIONS = [
    { label: "쉬움 (8x8)", size: 8 },
    { label: "보통 (9x9)", size: 9 },
    { label: "어려움 (10x10)", size: 10 },
];

// 🆕 Mock Data: 게임에 참여하는 팀과 고유 색상
const MOCK_TEAMS = [
    { id: 1, teamName: "바나나", team: "1조", color: "#FF5733", currentScore: 0, totalScore: 0, isHost: false },
    { id: 2, teamName: "사과조", team: "2조", color: "#33FF57", currentScore: 0, totalScore: 0, isHost: false },
    { id: 3, teamName: "레몬팀", team: "3조", color: "#3357FF", currentScore: 0, totalScore: 0, isHost: false },
];

// 🆕 Mock Grid Words (10x10 기준으로 100개)
const MOCK_WORDS = Array(100).fill().map((_, i) => `단어${i + 1}`);


// 🚨 그리드 초기화 함수
const initializeGrid = (size, words) => {
    const totalCells = size * size; // 🚨 수정: 총 셀 개수 계산
    const shuffledWords = [...words].sort(() => 0.5 - Math.random()).slice(0, totalCells); // 🚨 수정: 총 셀 개수만큼만 단어 사용

    return Array(totalCells).fill(null).map((_, index) => ({
        id: index,
        word: shuffledWords[index] || `단어${index + 1}`,
        owner: null, // 차지한 팀 ID
    }));
};


export default function SpeedWrite({ isHost = true }) {
    const navigate = useNavigate();
    const location = useLocation();
    
    const initialProps = location.state || {};
    const initialGameTeams = initialProps.initialTeams || MOCK_TEAMS;
    const roomCode = initialProps.roomCode || 'MOCK';

    // 🚨 게임 설정 상태 및 모드 상태
    const [config, setConfig] = useState({ 
        difficulty: DIFFICULTY_OPTIONS[0].size, // 8x8
        questionCount: 10,
        theme: '전체',
    }); 
    const [isSetupMode, setIsSetupMode] = useState(isHost); // 최초 진입 시 설정 모드
    
    // 🚨 게임 상태
    const [gameState, setGameState] = useState({
        round: 0, // 0: 준비, 1+: 게임 중
        teams: initialGameTeams.map(t => ({...t, currentScore: 0, totalScore: 0})),
        currentQuestionIndex: 0, 
        currentWord: "단어 입력 대기", // 🚨 현재 단어 개념 제거 (placeholder로 사용)
        maxQuestions: config.questionCount,
    });
    
    const [gridState, setGridState] = useState(initializeGrid(config.difficulty, MOCK_WORDS));
    const [scoreInput, setScoreInput] = useState({ selectedTeamId: null, scoreValue: 0 }); // 리더보드용
    const [userAnswer, setUserAnswer] = useState(''); // 참가자 입력
    
    // 🆕 입력 결과 메시지 상태
    const [statusMessage, setStatusMessage] = useState('단어를 입력해주세요.');


    const isGameActive = gameState.round > 0;
    const currentDifficulty = DIFFICULTY_OPTIONS.find(d => d.size === config.difficulty);
    const isPlayer = !isHost; 
    
    // 🚨 [WARNING FIX] sortedTeams는 LeaderBoard에 넘기거나 내부에서 사용
    const sortedTeams = useMemo(() => {
        return [...gameState.teams].sort((a, b) => b.totalScore - a.totalScore);
    }, [gameState.teams]);


    // 🆕 Effect: 난이도 설정 변경 시 그리드 초기화
    useEffect(() => {
        // 🚨 수정: 라운드 0일 때 (설정 모드) 그리드 크기 변경에 따라 새로 초기화
        if (gameState.round === 0) { 
            setGridState(initializeGrid(config.difficulty, MOCK_WORDS));
        }
    }, [config.difficulty, gameState.round]);
    
    // 🆕 Handler for settings change
    const handleConfigChange = (key, value) => {
        setConfig(c => ({...c, [key]: value}));
    };

    // 🚨 [NEW] 설정 저장 및 게임 시작 (SetupMode에서만 사용)
    const handleStartGame = () => {
        if (!isHost) return;
        
        // 🚨 Axios POST 요청 (설정값 서버 전송 Mocking)

        setIsSetupMode(false); 
        setGameState(prev => ({ 
            ...prev, 
            round: 1, 
            currentQuestionIndex: 1,
            maxQuestions: config.questionCount,
        }));
        // 🚨 수정: 게임 시작 시 그리드 최종 반영
        setGridState(initializeGrid(config.difficulty, MOCK_WORDS));
        setStatusMessage(`게임 시작! ${currentDifficulty.label} 그리드에서 단어를 차지하세요.`);
    };

    // 🚨 [NEW] 참가자 단어 입력 처리 (핵심 로직)
    const handleSubmitWord = (teamId, word) => {
        if (!isGameActive) {
            setStatusMessage("게임이 시작되지 않았습니다.");
            return;
        }
        
        const normalizedWord = word.trim().toLowerCase();
        
        // 1. 입력된 단어가 그리드에 존재하는지 찾습니다.
        const cellIndex = gridState.findIndex(cell => cell.word.toLowerCase() === normalizedWord);
        
        if (cellIndex !== -1) {
            const cell = gridState[cellIndex];
            
            if (cell.owner === null) {
                // 2. 칸이 비어있다면, 현재 팀이 차지합니다. (가장 먼저 입력한 팀)
                
                const currentTeam = gameState.teams.find(t => t.id === teamId);
                
                // 2.1. 그리드 상태 업데이트
                setGridState(prev => prev.map((c, idx) => 
                    idx === cellIndex ? { ...c, owner: teamId } : c
                ));

                // 2.2. 점수 업데이트 (차지한 칸 수 = 점수)
                setGameState(prev => ({
                    ...prev,
                    teams: prev.teams.map(t =>
                        t.id === teamId ? { ...t, currentScore: t.currentScore + 1, totalScore: t.totalScore + 1 } : t
                    ),
                }));
                
                setUserAnswer(''); // 입력창 초기화
                setStatusMessage(`✅ ${currentTeam.teamName}이 "${cell.word}" 칸을 차지했습니다!`);
                
            } else {
                // 3. 이미 다른 팀이 차지했음 (효과 없음)
                const ownerTeam = gameState.teams.find(t => t.id === cell.owner);
                setStatusMessage(`❌ "${cell.word}" 칸은 이미 ${ownerTeam ? ownerTeam.teamName : '다른 팀'}이 차지했습니다.`); 
            }
        } else {
            // 4. 정답 불일치 (그리드에 없는 단어)
            setStatusMessage(`❌ 단어 "${word}"는 그리드에 존재하지 않습니다.`); 
        }
        setUserAnswer('');
    };

    // 🚨 Host-only: 게임 종료/설정 변경 버튼 핸들러
    const handleHostControl = (action) => {
        if (!isHost) return;

        if (action === 'settings') {
            // 🚨 수정: 설정 모드로 전환 (게임 초기화 목적)
            setIsSetupMode(true);
            setStatusMessage("설정 변경 모드: 게임이 초기화됩니다.");
        } else if (action === 'end') {
            // ❌ 최종 점수 집계 및 저장 로직 필요 (임시 경고)
            alert("게임 종료 처리가 필요합니다.");
            handleEndGame();
        }
    };
    
    // 🚨 Host-only: 스킵 요청 버튼 핸들러 (Mocking)
    const handleSkipRequest = () => {
        setStatusMessage("Host에게 스킵 요청을 보냈습니다. (Host가 결정합니다.)");
    };

    // 🚨 LeaderBoard Mock Functions (최소한의 형태만 유지)
    const handleScoreUpdateLeaderboard = () => {};
    const handleEndGame = () => navigate(`/room/${roomCode}`);
    // 🚨 maxRounds는 이 게임에서 큰 의미가 없으므로 임시 값 사용
    const getGameStateMock = { round: gameState.round, maxRounds: config.difficulty * config.difficulty }; 
    

    // ----------------------------------------------------
    // UI 렌더링
    // ----------------------------------------------------
    if (isSetupMode) {
        return (
             <div className="speed-write-setup-container">
                <div className="setup-panel">
                    <h2>단어 빠르게 입력하기 설정</h2>
                    
                    {/* 1. 난이도 (그리드 크기) 설정 */}
                    <div className="setting-group-modal">
                        <label>그리드 크기:</label>
                        <div className="toggle-button-group">
                            {DIFFICULTY_OPTIONS.map(d => (
                                <button
                                    key={d.size}
                                    className={`toggle-button ${config.difficulty === d.size ? 'active' : ''}`}
                                    onClick={() => handleConfigChange('difficulty', d.size)}
                                >
                                    {d.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    {/* 2. 문제 개수 설정 제거 */}

                    {/* 3. 테마 설정 */}
                    <div className="setting-group-modal">
                        <label>테마 선택:</label>
                        <div className="toggle-button-group">
                            {THEME_OPTIONS.map(t => (
                                <button
                                    key={t}
                                    className={`toggle-button ${config.theme === t ? 'active' : ''}`}
                                    onClick={() => handleConfigChange('theme', t)}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    <button className="start-game-btn" onClick={handleStartGame}>
                        게임 시작 ({currentDifficulty.label})
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="speed-write-container">
            {/* 🚨 왼쪽: 컨트롤 패널 및 그리드 */}
            <div className="game-main-pane">
                
                {/* 1. 상단 정보 표시 (팀 색상, 점수) */}
                <div className="top-info-bar">
                    {gameState.teams.map(team => (
                        <span 
                            key={team.id} 
                            className="team-score-summary"
                            style={{ borderLeftColor: team.color }}
                        >
                            {team.teamName} : 
                            <span className="score-value" style={{ color: team.color }}>{team.currentScore} 점</span>
                        </span>
                    ))}
                </div>

                {/* 🚨 [MODIFIED] Host 설정 변경 버튼 (점수 밑, 상단) */}
                {isHost && (
                    <div className="host-actions-top">
                        <button className="settings-change-btn" onClick={() => handleHostControl('settings')}>
                            설정 변경 (게임 초기화)
                        </button>
                    </div>
                )}


                {/* 2. 단어 그리드 */}
                <div 
                    className="word-grid-container" 
                    style={{'--grid-size': config.difficulty}}
                >
                    {gridState.map(cell => {
                        const cellTeam = cell.owner ? gameState.teams.find(t => t.id === cell.owner) : null;
                        return (
                            <div 
                                key={cell.id} 
                                className={`grid-cell ${cell.owner !== null ? 'owned' : ''}`}
                                style={{
                                    backgroundColor: cellTeam ? cellTeam.color : '#f0f0f0',
                                }}
                            >
                                <span className="cell-word">{cell.word}</span>
                            </div>
                        );
                    })}
                </div>

                
                {/* 3. 현재 단어 및 입력 필드 컨트롤 패널 */}
                <div className="word-control-panel">
                    
                    {/* 🚨 문제 표시 영역 제거: 단어판 크기만 표시 */}
                    <h3 className="question-display">
                        단어판 크기: {currentDifficulty.label}
                    </h3>
                    
                    
                    {/* 🆕 메시지 표시 영역 (입력 필드 위) */}
                    <p className={`status-message ${statusMessage.startsWith('❌') ? 'error' : statusMessage.startsWith('✅') ? 'success' : 'info'}`}>
                         {statusMessage}
                    </p>

                    {isHost && isGameActive && (
                        <div className="player-input-area">
                            <input 
                                type="text" 
                                placeholder="단어를 입력하세요"
                                value={userAnswer}
                                onChange={(e) => setUserAnswer(e.target.value)}
                                onKeyDown={(e) => { 
                                    // 🚨 Enter 키 입력 시 제출 (Player 버전)
                                    if (e.key === 'Enter') handleSubmitWord(gameState.teams.find(t => !t.isHost).id, userAnswer); 
                                }}
                            />
                            {/* 🚨 제출 버튼: Player의 첫 번째 팀 ID를 Mock으로 전달 */}
                            <button className="submit-btn" onClick={() => handleSubmitWord(gameState.teams.find(t => !t.isHost).id, userAnswer)}>입력</button>
                        </div>
                    )}
                </div>
            </div>

            {/* 🚨 오른쪽: 리더보드 (재사용) */}
            <div className="leaderboard-pane-wrapper">
                <LeaderBoard 
                    teams={gameState.teams} 
                    isHost={isHost}
                    handleScoreUpdate={handleScoreUpdateLeaderboard} 
                    handleEndGame={handleEndGame}
                    gameState={getGameStateMock} 
                    scoreInput={scoreInput} 
                    setScoreInput={setScoreInput}
                    roomCode={roomCode}
                />
            </div>
        </div>
    );
}
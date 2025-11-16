import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import LeaderBoard from './LeaderBoard'; 
import './css/SongGame_Rec.css';

// 🆕 API 기본 URL 설정
const API_BASE_URL = 'http://localhost:8080/api/game/song';

// 🆕 설정 옵션 상수
const GENRE_OPTIONS = ['K-POP', 'POP', '발라드', '랩/힙합', 'OST', '전체']; 
const YEAR_OPTIONS = ['2000-2004', '2005-2009', '2010-2014', '2015-2019', '2020-2025', '전체'];


// 🆕 초기 임시 데이터 (Fallback & Round 0)
const FALLBACK_TEAMS = [
    { id: 1, teamName: "임시팀A", currentScore: 0, totalScore: 0 },
    { id: 2, teamName: "임시팀B", currentScore: 0, totalScore: 0 },
];
const MOCK_GAME_DATA = {
    round: 0, // 초기 라운드는 0
    maxRounds: 3, // 🆕 기본값
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ?controls=1&modestbranding=1&enablejsapi=1&autoplay=1", 
    songTitle: "테스트 노래",
    artist: "테스트 가수",
    initial: "ㅌㅅㅌ ㄴㄹ",
    teams: [
        { id: 1, teamName: "바나나", currentScore: 150, totalScore: 300 },
        { id: 2, teamName: "사과조", currentScore: 200, totalScore: 500 },
        { id: 3, teamName: "레몬팀", currentScore: 100, totalScore: 100 },
    ]
};

export default function SongGame({ isHost = true }) {
    const navigate = useNavigate();
    const location = useLocation();

    const initialProps = location.state || {}; 
    const initialGameTeams = initialProps.initialTeams || MOCK_GAME_DATA.teams;
    const roomCode = initialProps.roomCode || 'MOCK'; 
    
    // 🚨 게임 설정 상태 및 모드 상태
    const [config, setConfig] = useState({ 
        maxRounds: MOCK_GAME_DATA.maxRounds, 
        genre: [], // ✅ (요청 사항) 초기값 빈 배열 (모두 비활성화)
        yearRange: [], // ✅ (요청 사항) 초기값 빈 배열 (모두 비활성화)
    }); 
    const [isSetupMode, setIsSetupMode] = useState(isHost); // 최초 진입 시 설정 모드
    const [isSettingsOpen, setIsSettingsOpen] = useState(false); // 게임 진행 중 설정 모달 상태
    
    // 🚨 게임 상태 초기화
    const resetGameState = (initialTeams) => ({
        ...MOCK_GAME_DATA,
        teams: initialTeams.map(t => ({...t, currentScore: 0, totalScore: 0})),
        maxRounds: config.maxRounds, 
        videoUrl: MOCK_GAME_DATA.videoUrl, 
        answer: { song: MOCK_GAME_DATA.songTitle, artist: MOCK_GAME_DATA.artist, initial: MOCK_GAME_DATA.initial },
    });
    
    const [gameState, setGameState] = useState(resetGameState(initialGameTeams));

    const [hintStatus, setHintStatus] = useState({ artist: false, initial: false });
    const [scoreInput, setScoreInput] = useState({ selectedTeamId: null, scoreValue: 0 }); 
    const [userAnswer, setUserAnswer] = useState('');
    const [message, setMessage] = useState(isHost ? '게임 설정을 완료하고 시작해주세요.' : 'Host가 게임을 설정 중입니다...'); 
    const [showVideo, setShowVideo] = useState(false); 

    const sortedTeams = [...gameState.teams].sort((a, b) => b.currentScore - a.currentScore);
    const isPlayer = !isHost;

    // 🆕 Handler for button groups (updates config state)
    const handleConfigSelect = (key, value) => {
        setConfig(c => {
            let currentSelection = Array.isArray(c[key]) ? c[key] : [];
            let newSelection;

            if (value === '전체') {
                // '전체'를 클릭했고, 이미 '전체'만 선택된 상태면 선택 해제
                newSelection = currentSelection.includes('전체') && currentSelection.length === 1 ? [] : ['전체'];
            } else {
                // 다른 버튼 클릭
                if (currentSelection.includes(value)) {
                    // 이미 선택된 버튼이면 선택 해제
                    newSelection = currentSelection.filter(v => v !== value);
                } else {
                    // 새 버튼 선택 (기존 '전체'가 있었다면 제거)
                    newSelection = currentSelection.filter(v => v !== '전체');
                    newSelection.push(value);
                }
            }
            
            return {
                ...c,
                [key]: newSelection
            };
        });
    };

    // 🚨 [Axios 복구] 라운드 시작 시 데이터 로드
    // [수정] useEffect 의존성 배열에서 gameState.teams 제거
    useEffect(() => {
        const fetchRoundData = async (round) => {
            if (round === 0) { 
                 setMessage('Host가 "게임 시작" 버튼을 눌러 라운드를 시작해주세요.');
                 return;
            }
            
            try {
                setMessage(`라운드 ${round} 노래 로드 중...`);
                
                // 🆕 Mocking Server Response for Round 1+
                const newGameData = {
                    videoId: round % 2 === 1 ? "e2Yq5_u1MTE" : "b8m9zhdAEfA", 
                    songTitle: round % 2 === 1 ? "Celebrity" : "Good Day",
                    artist: "아이유",
                    initial: round % 2 === 1 ? "ㅅㄹㅂㄹㅌ" : "ㄱ ㄷ",
                    // teams 상태를 유지하면서 currentScore만 초기화
                    scoreboard: gameState.teams.map(t => ({...t, currentScore: 0}))
                };

                const newVideoUrl = `https://www.youtube.com/embed/${newGameData.videoId}?controls=1&modestbranding=1&enablejsapi=1&autoplay=1`;

                setGameState(prev => ({ 
                    ...prev,
                    round: round,
                    videoUrl: newVideoUrl, 
                    answer: { 
                        song: newGameData.songTitle, 
                        artist: newGameData.artist, 
                        initial: newGameData.initial 
                    },
                    teams: newGameData.scoreboard 
                }));
                
                setHintStatus({ artist: false, initial: false });
                setUserAnswer('');
                setMessage('노래가 시작되었습니다! 정답을 입력해주세요.');

            } catch (error) {
                setMessage(`라운드 ${round} 로드 실패. [${error.message}]`);
                console.error(`Failed to load round ${round}:`, error);
            }
        };

        if (gameState.round > 0 && !isSetupMode) { // 설정 완료 후 라운드가 1 이상일 때만 로드
            fetchRoundData(gameState.round);
        }
    }, [gameState.round, isSetupMode]); 


    // 🚨 [Axios 복구] 점수 부여 로직 (Mocking API Call)
    const handleScoreUpdate = async (type) => {
        const teamId = scoreInput.selectedTeamId;
        if (!teamId) {
            alert('팀을 먼저 선택해주세요.');
            return;
        }

        let scoreValue = type === 'add' ? 1 : scoreInput.scoreValue;
        
        try {
            // 🚨 Axios POST 요청 (Mocking)
            /* const response = await axios.post(`${API_BASE_URL}/score/update`, { ... }); */
            
            // 🆕 Mocking Successful Update
            const updatedTeams = gameState.teams.map(t => {
                if (t.id === teamId) {
                    const newScore = type === 'add' ? t.currentScore + scoreValue : scoreValue;
                    // ✅ totalScore도 함께 업데이트
                    const newTotalScore = type === 'add' ? t.totalScore + scoreValue : (newScore - t.currentScore + t.totalScore);
                    return { ...t, currentScore: newScore, totalScore: newTotalScore }; 
                }
                return t;
            });

            setGameState(prev => ({ ...prev, teams: updatedTeams }));

            // 🚨 FIX: selectedTeamId와 scoreValue를 모두 초기화
            setScoreInput({ selectedTeamId: null, scoreValue: 0 }); 
            alert(`팀 ${gameState.teams.find(t => t.id === teamId).teamName}의 점수가 ${type === 'add' ? `+1` : scoreValue}점으로 업데이트되었습니다.`);

        } catch (error) {
            alert('점수 수정 중 오류가 발생했습니다. (API Error)');
        }
    };

    // [수정] 힌트 표시 로직 강화 및 alert 제거
    const handleShowHint = async (type) => {
        if (hintStatus[type]) return; 

        try {
            // 🚨 Axios POST 요청 (Mocking - 힌트 사용 보고)
            /* const response = await axios.post(`${API_BASE_URL}/hint/request`, { roomCode: 'MOCK', hintType: type }); */

            // 힌트 상태를 먼저 업데이트
            setHintStatus(prev => {
                const newStatus = { ...prev, [type]: true };
                console.log(`Hint status updated: ${type} is now true.`, newStatus); // 디버깅용 로그
                return newStatus;
            });
            
            // 메시지 업데이트
            setMessage('노래를 듣고 정답을 입력해주세요!'); 

        } catch (error) {
             console.error('힌트 사용 중 오류가 발생했습니다. (API Error)', error);
             setMessage('힌트 사용 중 오류 발생.');
        }
    };

    const handleCheckAnswer = () => {
        if (gameState.round === 0) return; 
        
        setShowVideo(true); // 레이어 투명화 (영상 보임)
        setMessage(`정답 공개: ${gameState.answer.song} - ${gameState.answer.artist}`);
        setUserAnswer(gameState.answer.song); 
    };

    // 🚨 1. [NEW] 게임 종료 후 데이터 저장 및 페이지 복귀
    const handleEndGame = async () => {
        const confirmation = window.confirm("게임을 종료하고 결과를 저장하시겠습니까?");
        if (!confirmation) return;

        try {
            setMessage('게임 결과를 서버에 저장 중...');
            
            // 🚨 Axios POST 요청 (랭킹 데이터 및 게임 종류 저장)
            const finalGameLog = {
                gameType: 'SongGame',
                roomCode: roomCode, // 실제 방 코드
                finalRankings: sortedTeams.map(team => ({
                    teamName: team.teamName,
                    totalScore: team.totalScore,
                    currentScore: team.currentScore 
                }))
            };
            
            /* const response = await axios.post(`${API_BASE_URL}/game/end`, finalGameLog); */
            
            alert("게임 종료 및 랭킹이 성공적으로 저장되었습니다.");
            
            navigate(`/room/${roomCode}`); 

        } catch (error) {
            alert("게임 결과 저장 중 오류가 발생했습니다.");
            console.error("Game End Error:", error);
        }
    };


    // 🚨 2. [수정] 다음 노래 넘기기 (최대 라운드 체크 및 종료 호출)
    const handleNextSong = async () => {
        // [수정] 라운드 0에서 '게임 시작' 처리 로직 (이전 답변에서 수정 완료)
        if (gameState.round === 0 && !isSetupMode) { 
            handleSaveConfig(true); // 설정 저장 및 1라운드 시작
            return;
        }

        // 🚨 최대 라운드 체크
        if (gameState.round >= gameState.maxRounds) {
            handleEndGame(); 
            return;
        }

        try {
            // 🚨 Axios POST 요청 (다음 라운드 시작 요청 Mocking)
            
            setShowVideo(false); 
            setGameState(prev => ({ ...prev, round: prev.round + 1 }));
            
        } catch (error) {
            alert('다음 노래 로드 요청 실패.');
        }
    };
    
    // 🆕 설정 저장 및 게임 시작 (SetupMode에서만 사용)
    const handleSaveConfig = (shouldStartGame = false) => {
        // config 변경 사항을 gameState에 반영
        setGameState(prev => ({ 
            ...prev, 
            maxRounds: config.maxRounds,
            // ✅ config의 장르/연도도 gameState에 저장 (표시용)
            config: config 
        }));
        
        if (shouldStartGame) {
            // 🚨 게임 시작 시, 설정이 비어있으면 alert
            if (config.genre.length === 0 || config.yearRange.length === 0) {
                alert("적어도 하나 이상의 '장르'와 '연도'를 선택해야 합니다.");
                return;
            }
            setIsSetupMode(false); // 설정 모드 해제
            setGameState(prev => ({...prev, round: 1})); // 1라운드 시작
        } else {
             // ✅ 게임 중 '설정 저장'
             setIsSettingsOpen(false);
             setMessage('설정이 저장되었습니다. 다음 게임부터 반영됩니다.');
        }
    };
    
    // 🆕 게임 초기화 (설정 모달 다시 열기)
    const handleResetGame = () => {
        if (!window.confirm("현재 진행 중인 모든 점수와 라운드를 초기화하고 게임을 재설정하시겠습니까?")) {
            return;
        }
        // 모든 상태를 초기화하고 설정 모드로 돌아감
        setGameState(resetGameState(initialGameTeams));
        // 🚨 Config도 초기화 (빈 배열)
        setConfig({ maxRounds: 3, genre: [], yearRange: [] }); 
        setHintStatus({ artist: false, initial: false });
        setShowVideo(false);
        setScoreInput({ selectedTeamId: null, scoreValue: 0 });
        setIsSetupMode(true); 
        setIsSettingsOpen(false); 
        setMessage('게임이 초기화되었습니다. 설정을 다시 확인해주세요.');
    };

    
    const handleSubmitAnswer = async () => {
        if (!userAnswer) {
            alert('정답을 입력해주세요.');
            return;
        }
        
        try {
            setMessage(`정답 "${userAnswer}" 서버 제출 중...`);

            // 🚨 Axios POST 요청 (정답 제출 및 검사 요청 Mocking)
            /* const response = await axios.post(`${API_BASE_URL}/answer/submit`, { ... }); */

            const isCorrect = userAnswer.toLowerCase() === gameState.answer.song.toLowerCase().substring(0, userAnswer.length); 

            if (isCorrect) {
                 setMessage(`정답입니다! 🎉 정답 확인 버튼을 기다리세요.`);
            } else {
                 setMessage(`오답입니다. 다시 시도하세요.`);
            }

        } catch (error) {
            setMessage('정답 제출에 실패했습니다. 네트워크를 확인하세요.');
        }
        setUserAnswer('');
    };

    const isCovered = gameState.round === 0 || !showVideo; 
    const isLastRound = gameState.round >= gameState.maxRounds;


    // 🚨 🆕 설정 모드 렌더링
    if (isSetupMode || isSettingsOpen) {
        return (
            <div className={`song-game-setup-container modal-overlay`}>
                <div className={`setup-panel modal-content`}>
                    <h2>노래 맞추기 게임 설정</h2>
                    <p className="setup-info">총 팀 수: {gameState.teams.length}팀</p>
                    
                    <div className="setting-group-modal">
                        <label htmlFor="maxRounds">총 라운드 수:</label>
                        <div className="input-with-buttons">
                            <button onClick={() => setConfig(c => ({...c, maxRounds: Math.max(1, c.maxRounds - 1)}))}>-</button>
                            <input
                                id="maxRounds"
                                type="number"
                                value={config.maxRounds}
                                onChange={(e) => setConfig(c => ({...c, maxRounds: Math.min(100, parseInt(e.target.value) || 1)}))}
                                min="1"
                                max="100" // ✅ (요청 사항) 최대 100
                            />
                            <button onClick={() => setConfig(c => ({...c, maxRounds: Math.min(100, c.maxRounds + 1)}))}>+</button>
                        </div>
                    </div>
                    
                    {/* 🆕 장르 설정 (버튼 그룹) */}
                    <div className="setting-group-modal">
                        <label>장르 선택:</label>
                        <div className="toggle-button-group">
                            {GENRE_OPTIONS.map(g => (
                                <button
                                    key={g}
                                    className={`toggle-button ${config.genre.includes(g) ? 'active' : ''}`}
                                    onClick={() => handleConfigSelect('genre', g)}
                                >
                                    {g}
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    {/* 🆕 연도 설정 (버튼 그룹) */}
                    <div className="setting-group-modal">
                        <label>노래 발매 연도:</label>
                        <div className="toggle-button-group">
                            {YEAR_OPTIONS.map(y => (
                                <button
                                    key={y}
                                    className={`toggle-button ${config.yearRange.includes(y) ? 'active' : ''}`}
                                    onClick={() => handleConfigSelect('yearRange', y)}
                                >
                                    {y}
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    <div className="setup-actions">
                        {isSetupMode ? (
                            <button className="next-btn start-game-btn" onClick={() => handleSaveConfig(true)}>
                                게임 시작
                            </button>
                        ) : (
                            // ✅ (요청 사항) 게임 중 설정 모달 버튼 변경
                            <>
                                <button className="cancel-btn" onClick={handleResetGame} style={{backgroundColor: '#e74c3c'}}>
                                    게임 초기화
                                </button>
                                <button className="next-btn start-game-btn" onClick={() => handleSaveConfig(false)}>
                                    설정 저장
                                </button>
                                <button className="cancel-btn" onClick={() => setIsSettingsOpen(false)} style={{backgroundColor: '#95a5a6'}}>
                                    닫기
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        );
    }
    
    // 🆕 게임 진행 모드 렌더링
    return (
        <div className="song-game-rec-container">
            {/* 왼쪽: 유튜브 영상 및 정답/힌트 영역 */}
            <div className="game-control-pane">
                
                {/* 🚨 1. 라운드 헤더와 설정 버튼 래퍼 */}
                <div className="round-header">
                    <h3>라운드 {gameState.round === 0 ? '준비' : `${gameState.round} / ${gameState.maxRounds}`}</h3>
                    {/* 🚨 [NEW] 게임 설정 버튼 (위치 이동) */}
                    {isHost && (
                        <button 
                            className="game-settings-btn" 
                            onClick={() => setIsSettingsOpen(true)}
                            title="게임 설정 수정/초기화"
                        >
                            ⚙️ 게임 설정
                        </button>
                    )}
                </div>

                {/* 🚨 2. 활성화된 설정 표시 영역 */}
                <div className="game-config-display">
                    <span className="config-tag">
                        장르: {config.genre.length > 0 ? config.genre.join(', ') : '미지정'}
                    </span>
                    <span className="config-tag">
                        연도: {config.yearRange.length > 0 ? config.yearRange.join(', ') : '미지정'}
                    </span>
                </div>
                
                {/* 1. 유튜브 영상 컨테이너 */}
                <div className="video-container">
                    <iframe
                        width="100%"
                        height="100%"
                        src={gameState.videoUrl} 
                        frameBorder="0"
                        allow="autoplay; encrypted-media"
                        title="YouTube video player"
                    ></iframe>

                    {/* 🚨 Host 모드: 2개의 블로커로 오른쪽 하단 50x200 구멍을 만듦 */}
                    {isHost && isCovered && (
                        <>
                            {/* 1. 상단 전체, 좌측, 하단 대부분을 덮는 블로커 */}
                            <div className="iframe-clickable-blocker blocker-top-and-left"></div>
                            
                            {/* 2. 비워둔 우측 영역의 상단 부분을 덮는 블로커 */}
                            <div className="iframe-clickable-blocker blocker-bottom-left"></div>
                        </>
                    )}
                    
                    {/* Player 모드: 메시지 레이어 */}
                    {isPlayer && isCovered && (
                        <div className="youtube-player-message-layer">
                            <p className="game-message">{message}</p>
                        </div>
                    )}
                </div>

                {/* 2. 힌트 및 정답 영역 */}
                <div className="hint-control-area">
                    {/* 2.1. 정답 입력 (Player-only) 또는 메시지 (Host-only) */}
                    {isPlayer ? (
                        <div className="answer-submission-box">
                            <input 
                                type="text" 
                                placeholder="정답을 입력하세요" 
                                value={userAnswer}
                                onChange={(e) => setUserAnswer(e.target.value)}
                                disabled={showVideo}
                            />
                            <button className="submit-btn" onClick={handleSubmitAnswer} disabled={showVideo}>제출</button>
                        </div>
                    ) : (
                        <div className="answer-input-box host-message">
                            <p>
                                {showVideo
                                    ? `정답: ${gameState.answer.song} (${gameState.answer.artist})`
                                    : `참가자들이 정답을 제출하고 있습니다.`
                                }
                            </p>
                        </div>
                    )}
                    
                    {/* 2.2. 힌트 디스플레이 (Both roles see this) */}
                    <div className="hint-display">
                        {hintStatus.artist && <span className="hint-tag artist-hint">가수: {gameState.answer.artist}</span>}
                        {hintStatus.initial && <span className="hint-tag initial-hint">초성: {gameState.answer.initial}</span>}
                    </div>

                    {/* 2.3. 방장 컨트롤 버튼 (Host-only) */}
                    {isHost && (
                        <div className="host-controls">
                            <button className="hint-btn" onClick={() => handleShowHint('artist')} disabled={hintStatus.artist || showVideo}>가수 힌트</button>
                            <button className="hint-btn" onClick={() => handleShowHint('initial')} disabled={hintStatus.initial || showVideo}>초성 힌트</button>
                            
                            {!showVideo ? (
                                <button className="next-btn" onClick={handleCheckAnswer} disabled={gameState.round === 0}>정답 확인</button>
                            ) : (
                                <button className="next-btn next-step-btn" onClick={handleNextSong}>
                                    {/* 라운드 0에서는 '게임 시작'으로, 그 외에는 라운드 상태에 따라 텍스트 변경 */}
                                    {gameState.round === 0 ? '게임 시작' : (isLastRound ? '게임 종료' : '➡️ 다음 노래')}
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* 오른쪽: 점수판 */}
            <div className="score-pane-wrapper">
                 <LeaderBoard 
                    teams={gameState.teams}
                    isHost={isHost}
                    handleScoreUpdate={handleScoreUpdate}
                    handleEndGame={handleEndGame}
                    gameState={gameState}
                    scoreInput={scoreInput}
                    setScoreInput={setScoreInput}
                    roomCode={roomCode}
                 />
            </div>
        </div>
    );
}
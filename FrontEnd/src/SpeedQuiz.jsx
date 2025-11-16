import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import LeaderBoard from './LeaderBoard'; 
import './css/SpeedQuiz.css'; // New CSS file for this game

// --- 설정 옵션 상수 ---
const THEME_OPTIONS = ['동물', '음식', '간식', '물건', '인물', '전체'];
const QUESTION_COUNT_OPTIONS = [10, 15, 20, 25, 30];

// '전체' 자동 활성화 로직을 위한 맵
const OPTIONS_MAP = {
    themes: THEME_OPTIONS,
};

// --- 임시 데이터 ---
const MOCK_QUIZ_DATA_POOL = [
    { id: 1, word: '사자', theme: '동물' },
    { id: 2, word: '딸기', theme: '음식' },
    { id: 3, word: '초콜릿', theme: '간식' },
    { id: 4, word: '책상', theme: '물건' },
    { id: 5, word: '유재석', theme: '인물' },
    { id: 6, word: '호랑이', theme: '동물' },
    { id: 7, word: '피자', theme: '음식' },
    { id: 8, word: '컴퓨터', theme: '물건' },
    { id: 9, word: '아이유', theme: '인물' },
    { id: 10, word: '감자칩', theme: '간식' },
];

const MOCK_GAME_DATA = {
    round: 0,
    maxRounds: 10, // 기본값
    currentWord: { word: '게임 시작', theme: '준비' },
    teams: [
        { id: 1, teamName: "바나나", currentScore: 0, totalScore: 0 },
        { id: 2, teamName: "사과조", currentScore: 0, totalScore: 0 },
    ]
};

export default function SpeedQuizGame({ isHost = true }) {
    const navigate = useNavigate();
    const location = useLocation();

    const initialProps = location.state || {};
    const initialGameTeams = initialProps.initialTeams || MOCK_GAME_DATA.teams;
    const roomCode = initialProps.roomCode || 'MOCK';

    // --- 상태 관리 ---
    const [config, setConfig] = useState({
        maxRounds: 10,
        themes: [], // 초기 비활성화
    });
    const [isSetupMode, setIsSetupMode] = useState(isHost);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    
    // (요청 사항) LeaderBoard 연동을 위해 SongGame과 동일한 상태 구조 사용
    const [gameState, setGameState] = useState({
        ...MOCK_GAME_DATA,
        teams: initialGameTeams.map(t => ({...t, currentScore: 0, totalScore: 0})),
        maxRounds: config.maxRounds,
        config: config,
    });
    const [scoreInput, setScoreInput] = useState({ selectedTeamId: null, scoreValue: 0 });
    const [skipRequested, setSkipRequested] = useState(false); // (요청 사항) 스킵 요청 상태
    
    // ✅ (요청 사항) 이번 게임에서 사용할 단어 목록
    const [quizWords, setQuizWords] = useState([]);

    const isPlayer = !isHost;

    // --- 설정 모드 핸들러 ---
    const handleConfigSelect = (key, value) => {
        const allOptions = OPTIONS_MAP[key];
        const allOptionsWithoutAll = allOptions.filter(opt => opt !== '전체');

        setConfig(c => {
            let currentSelection = Array.isArray(c[key]) ? c[key] : [];
            let newSelection;

            if (value === '전체') {
                newSelection = currentSelection.includes('전체') && currentSelection.length === 1 ? [] : ['전체'];
            } else {
                if (currentSelection.includes(value)) {
                    newSelection = currentSelection.filter(v => v !== value);
                } else {
                    newSelection = [...currentSelection.filter(v => v !== '전체'), value];
                }
                const allOtherSelected = allOptionsWithoutAll.every(opt => newSelection.includes(opt));
                if (newSelection.length === allOptionsWithoutAll.length && allOtherSelected) {
                    newSelection = ['전체'];
                }
            }
            return { ...c, [key]: newSelection };
        });
    };

    const handleConfigCountSelect = (count) => {
        setConfig(c => ({ ...c, maxRounds: count }));
    };

    const handleSaveConfig = (shouldStartGame = false) => {
        setGameState(prev => ({
            ...prev,
            maxRounds: config.maxRounds,
            config: config
        }));
        
        if (shouldStartGame) {
            if (config.themes.length === 0) {
                alert("적어도 하나 이상의 '테마'를 선택해야 합니다.");
                return;
            }
            setIsSetupMode(false);
            setGameState(prev => ({ ...prev, round: 1 })); // 1라운드 시작
        } else {
            setIsSettingsOpen(false);
        }
    };

    // ✅ (요청 사항) 게임 초기화 로직 (확인 창 제거)
    const handleResetGame = () => {
        // if (!window.confirm("게임을 초기화하시겠습니까?")) return; // 이중 확인 방지
        setGameState(prev => ({
            ...prev,
            ...MOCK_GAME_DATA,
            teams: initialGameTeams.map(t => ({...t, currentScore: 0, totalScore: 0})),
            config: { maxRounds: 10, themes: [] },
        }));
        setConfig({ maxRounds: 10, themes: [] });
        setSkipRequested(false);
        setIsSetupMode(true);
        setIsSettingsOpen(false);
    };
    
    // ✅ (요청 사항) 게임 중 설정 모달에서 사용되는 함수
    const handleSaveAndResetGame = () => {
        if (config.themes.length === 0) {
            alert("적어도 하나 이상의 '테마'를 선택해야 합니다.");
            return;
        }
        if (!window.confirm("설정을 저장하고 게임을 초기화하시겠습니까?")) return;
        
        handleSaveConfig(false); // 설정 저장
        handleResetGame(); // 게임 초기화 (내부 확인 창 없음)
    };

    // --- 인게임 로직 (SongGame과 동일한 LeaderBoard 핸들러) ---
    const handleScoreUpdate = async (type) => {
        const teamId = scoreInput.selectedTeamId;
        if (!teamId) {
            alert('팀을 먼저 선택해주세요.');
            return;
        }
        let scoreValue = type === 'add' ? 1 : scoreInput.scoreValue;
        
        // (API 호출 로직 ... )
        
        const updatedTeams = gameState.teams.map(t => {
             if (t.id === teamId) {
                 const newScore = type === 'add' ? t.currentScore + scoreValue : scoreValue;
                 const newTotalScore = type === 'add' ? t.totalScore + scoreValue : (newScore - t.currentScore + t.totalScore);
                 return { ...t, currentScore: newScore, totalScore: newTotalScore }; 
             }
             return t;
        });
        setGameState(prev => ({ ...prev, teams: updatedTeams }));
        setScoreInput(prev => ({ ...prev, scoreValue: 0 })); 
    };

    const handleEndGame = async () => {
        if (!window.confirm("게임을 종료하고 결과를 저장하시겠습니까?")) return;
        // (API 호출 로직 ...)
        alert("게임 종료!");
        navigate(`/room/${roomCode}`); // 방으로 복귀
    };

    // --- 스피드 퀴즈 전용 로직 ---

    // ✅ (요청 사항) 라운드 시작 시 단어 목록 생성 및 단어 가져오기
    useEffect(() => {
        const fetchRoundData = async (round) => {
            if (round === 0) { 
                 return;
            }
            
            // ✅ (요청 사항) 1. 'round 1'일 때만 문제 목록을 생성하고 섞습니다.
            if (round === 1) {
                try {
                    // (API 호출 시)
                    // const response = await axios.post(`${API_BASE_URL}/start`, { config: gameState.config });
                    // const words = response.data.words;
                    
                    // --- Mocking ---
                    const selectedThemes = gameState.config.themes;
                    let filteredPool;

                    if (selectedThemes.includes('전체') || selectedThemes.length === 0) {
                        filteredPool = MOCK_QUIZ_DATA_POOL;
                    } else {
                        filteredPool = MOCK_QUIZ_DATA_POOL.filter(word => 
                            selectedThemes.includes(word.theme)
                        );
                    }

                    if (filteredPool.length === 0) {
                        alert("선택한 테마에 해당하는 단어가 없습니다. '전체' 테마로 다시 시작합니다.");
                        filteredPool = MOCK_QUIZ_DATA_POOL;
                    }

                    // 리스트 섞기 (Fisher-Yates shuffle)
                    let shuffled = [...filteredPool].sort(() => Math.random() - 0.5);
                    
                    // 문제 개수(maxRounds)만큼 자르기
                    shuffled = shuffled.slice(0, gameState.maxRounds);
                    
                    // 만약 섞인 단어가 maxRounds보다 적으면, maxRounds를 조절
                    if (shuffled.length < gameState.maxRounds) {
                        setGameState(prev => ({ ...prev, maxRounds: shuffled.length }));
                    }

                    setQuizWords(shuffled); // 섞인 단어 목록을 state에 저장
                    // --- End Mocking ---

                    // 2. 첫 번째 단어 설정
                    const firstWord = shuffled[0] || { word: '단어 없음', theme: '오류' };
                    setGameState(prev => ({ 
                        ...prev,
                        currentWord: firstWord, 
                        teams: prev.teams.map(t => ({...t, currentScore: 0, totalScore: t.totalScore || 0}))
                    }));
                    setSkipRequested(false);
                
                } catch (error) {
                    console.error(`Failed to load round ${round}:`, error);
                }
            } else {
                // ✅ (요청 사항) 3. 'round 2' 부터는 quizWords state에서 다음 단어를 가져옵니다.
                if (round > quizWords.length) {
                    handleEndGame(); // 단어 목록을 다 썼으면 게임 종료
                    return;
                }
                
                const nextWord = quizWords[round - 1]; // round는 1-based, 배열은 0-based
                setGameState(prev => ({ 
                    ...prev,
                    currentWord: nextWord,
                }));
                setSkipRequested(false); // 스킵 요청 초기화
            }
        };

        if (!isSetupMode) { // 설정 완료 후 (round가 0이든 1이든)
            fetchRoundData(gameState.round);
        }
    // ✅ 의존성 배열에서 gameState.teams 제거
    }, [gameState.round, isSetupMode]); 

    // (요청 사항) 호스트가 '정답' 또는 '스킵'을 누름
    const handleGameAction = (action) => {
        // action: 'correct' or 'skip'
        if (action === 'correct') {
            // 점수는 호스트가 리더보드에서 수동으로 +1 부여
            console.log("정답 처리 (점수는 수동 부여)");
        }
        
        const nextRound = gameState.round + 1;
        // ✅ 다음 라운드로 상태 변경 -> useEffect가 단어를 가져올 것임
        setGameState(prev => ({ ...prev, round: nextRound }));
    };

    // (요청 사항) 플레이어가 '스킵 요청'을 누름
    const handleSkipRequest = () => {
        // (웹소켓으로 호스트에게 전송 로직 ...)
        setSkipRequested(true);
        // 버튼 잠시 비활성화
        setTimeout(() => setSkipRequested(false), 3000); // 3초 후 자동 해제
    };


    // --- 렌더링 ---

    // 1. 설정 모드 렌더링
    if (isSetupMode || isSettingsOpen) {
        return (
            <div className={`song-game-setup-container modal-overlay`}>
                <div className={`setup-panel modal-content`}>
                    <h2>스피드 퀴즈 게임 설정</h2>
                    <p className="setup-info">총 팀 수: {gameState.teams.length}팀</p>
                    
                    {/* (요청 사항) 문제 개수 선택 */}
                    <div className="setting-group-modal">
                        <label>문제 개수 (총 라운드):</label>
                        <div className="toggle-button-group">
                            {QUESTION_COUNT_OPTIONS.map(count => (
                                <button
                                    key={count}
                                    className={`toggle-button ${config.maxRounds === count ? 'active' : ''}`}
                                    onClick={() => handleConfigCountSelect(count)}
                                >
                                    {count}개
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    {/* (요청 사항) 테마 선택 */}
                    <div className="setting-group-modal">
                        <label>테마 선택:</label>
                        <div className="toggle-button-group">
                            {THEME_OPTIONS.map(g => (
                                <button
                                    key={g}
                                    className={`toggle-button ${config.themes.includes(g) ? 'active' : ''}`}
                                    onClick={() => handleConfigSelect('themes', g)}
                                >
                                    {g}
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
                            <>
                                <button className="next-btn start-game-btn" onClick={handleSaveAndResetGame} style={{backgroundColor: '#e74c3c'}}>
                                    설정 완료 및 초기화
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
    
    // 2. 게임 진행 모드 렌더링
    return (
        <div className="speed-quiz-container">
            {/* 왼쪽: 단어 표시 및 컨트롤 영역 */}
            <div className="game-control-pane">
                
                <div className="round-header">
                    <h3>라운드 {gameState.round} / {gameState.maxRounds}</h3>
                    {isHost && (
                        // ✅ (요청 사항) '설정' 버튼 -> '초기화' 버튼으로 변경
                        <button 
                            className="game-settings-btn" 
                            onClick={() => {
                                if(window.confirm("게임을 초기화하시겠습니까?")) {
                                    handleResetGame();
                                }
                            }}
                            title="게임 초기화"
                            style={{backgroundColor: '#e74c3c'}} // 🚨 초기화 버튼 스타일
                        >
                            🔄 게임 초기화
                        </button>
                    )}
                </div>

                {/* (요청 사항) 단어 표시 영역 */}
                <div className="word-display-box">
                    <span className="word-theme-tag">{gameState.currentWord.theme}</span>
                    <h1 className="current-word">{gameState.currentWord.word}</h1>
                </div>

                {/* 힌트 및 컨트롤 영역 */}
                <div className="quiz-controls-area">
                    {isHost ? (
                        // (요청 사항) 호스트 컨트롤
                        <div className="host-quiz-controls">
                            <button className="quiz-btn correct-btn" onClick={() => handleGameAction('correct')}>정답</button>
                            <button className="quiz-btn skip-btn" onClick={() => handleGameAction('skip')}>스킵</button>
                            {/* (요청 사항) 스킵 요청 표시 */}
                            {skipRequested && (
                                <div className="skip-request-indicator">
                                    스킵 요청!
                                </div>
                            )}
                        </div>
                    ) : (
                        // (요청 사항) 플레이어 컨트롤
                        <div className="player-quiz-controls">
                            <button className="quiz-btn skip-request-btn" onClick={handleSkipRequest} disabled={skipRequested}>
                                {skipRequested ? '요청 전송됨' : '스킵 요청'}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* 오른쪽: 점수판 (리더보드) */}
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
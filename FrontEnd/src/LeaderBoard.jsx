import React from 'react';
import './css/LeaderBoard.css';

export default function LeaderBoard({ teams, isHost, handleScoreUpdate, handleEndGame, gameState, scoreInput, setScoreInput }) {
    // 🚨 FIX: teams prop이 유효한 배열이 아닐 경우 빈 배열로 초기화하여 map 오류 방지
    const validTeams = Array.isArray(teams) ? teams : [];
    // RoomSetting에서는 totalScore가 0이므로, 정렬은 필요 없지만 로직 유지를 위해 totalScore로 정렬 (현재는 0점 기준)
    const sortedTeams = [...validTeams].sort((a, b) => b.totalScore - a.totalScore); 

    return (
        <div className="score-pane">
            
            {/* 1. 현재 게임 점수판 (정렬 기준) */}
            <h4>현재 라운드 점수판 (총 점수 기준)</h4>
            <div className="scoreboard current-score">
                {/* 🚨 점수판 헤더 */}
                <div className="score-item score-header">
                    <span className="rank-name">순위</span>
                    <span className="team-name">팀 이름</span>
                    <span className="current-score-value">현재 점수</span>
                    <span className="total-score-value">총 점수</span>
                </div>
                
                {/* 🚨 FIX: 팀 데이터가 없을 경우 메시지 표시 */}
                {validTeams.length === 0 && <p style={{ textAlign: 'center', padding: '10px' }}>점수를 받아올 수 없습니다.</p>}
                
                {sortedTeams.map((team, index) => (
                    // RoomSetting 미리보기에서는 currentScore와 totalScore가 0으로 고정됩니다.
                    <div key={team.id} className={`score-item rank-${index + 1}`}>
                        <span className="rank-name">{index + 1}위</span>
                        <span className="team-name">{team.teamName}</span>
                        <span className="current-score-value">{team.currentScore}점</span>
                        <span className="total-score-value">{team.totalScore}점</span>
                    </div>
                ))}
            </div>

            {/* 3. 점수 수정/부여 기능 (Host-only) */}
            {isHost && (
                <>
                    <div className="score-update-section">
                        <h4>점수 부여/수정</h4>
                        
                        {/* 1. 팀 선택 드롭다운 */}
                        <select 
                            value={scoreInput.selectedTeamId || ""} 
                            onChange={e => setScoreInput(prev => ({...prev, selectedTeamId: Number(e.target.value)}))} 
                        >
                            <option value="" disabled>팀 선택</option>
                            {validTeams.map(team => (
                                <option key={team.id} value={team.id}>{team.teamName}</option>
                            ))}
                        </select>

                        {/* 2. +1점 부여 버튼 (팀 선택 바로 밑) */}
                        <button 
                            className="quick-add-button" 
                            onClick={() => handleScoreUpdate('add')} 
                            disabled={!scoreInput.selectedTeamId}
                            style={{ backgroundColor: '#4CAF50', color: 'white' }} 
                        >
                            +1점 부여
                        </button>
                        
                        {/* 3. 점수 입력 및 수정 버튼 그룹 */}
                        <div className="score-set-group"> 
                            <input
                                type="number"
                                placeholder="수정할 점수 입력"
                                // [수정된 로직] scoreValue가 null이면 빈 문자열로 표시
                                value={scoreInput.scoreValue === null ? '' : scoreInput.scoreValue}
                                // [수정된 로직] 값이 비어있으면 null로 저장, 숫자가 아니면 0으로 저장
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setScoreInput(prev => ({
                                        ...prev,
                                        scoreValue: value === '' ? null : parseInt(value) || 0
                                    }));
                                }} 
                                disabled={!scoreInput.selectedTeamId}
                                className="score-input-field" 
                            />
                            <button 
                                onClick={() => handleScoreUpdate('set')}
                                // scoreValue가 null이거나 NaN이 아니면 활성화
                                disabled={!scoreInput.selectedTeamId || scoreInput.scoreValue === null || isNaN(scoreInput.scoreValue)}
                                className="score-set-button" 
                            >
                                점수 수정
                            </button>
                        </div>
                    </div>
                    
                    {/* 🚨 게임 종료 버튼 독립적으로 배치 */}
                    <button className="next-btn end-game-btn" onClick={handleEndGame} disabled={gameState.round === 0}>
                        게임 종료 및 결과 저장
                    </button>
                </>
            )}
        </div>
    );
}
import React, { useState, useEffect, useMemo } from 'react';
import './css/MinigameDetail.css';

// 🚨 복구: GAME_OPTIONS는 내부에서 정의
const GAME_OPTIONS = [
    { id: 'song', name: '노래 맞추기 게임', description: '음악을 듣고 제목이나 가수를 맞춥니다.', img: 'bg-headphone' },
    { id: 'character', name: '캐릭터 맞추기 게임', description: '화면에 표시된 이미지의 캐릭터 이름을 맞춥니다.', img: 'bg-person' },
    { id: 'quiz', name: '스피드 퀴즈 게임', description: '단어 설명을 보고 재빨리 정답을 입력합니다.', img: 'bg-timer' },
    { id: 'write', name: '단어 빠르게 입력하기 게임', description: '주어진 단어를 누가 더 빨리 정확하게 입력하는지 겨룹니다.', img: 'bg-keyboard' },
    { id: 'draw', name: '당첨자/벌칙자 뽑기 게임', description: '참가자 중 랜덤으로 당첨자나 벌칙자를 뽑습니다.', img: 'bg-slots' },
    { id: 'treasure', name: '보물 찾기 게임', description: '숨겨진 단서나 이미지를 찾습니다.', img: 'bg-map' },
];

// --- 캐러셀 설정 상수 ---
const CARD_WIDTH = 420;
const MARGIN_RIGHT = -120; 
const VIEWPORT_WIDTH = 950;

const MOVEMENT_UNIT = CARD_WIDTH + MARGIN_RIGHT; 
const CENTER_OFFSET = (VIEWPORT_WIDTH / 2) - (CARD_WIDTH / 2);

export default function MinigameDetail({ onClose, onSelect, initialGame }) { 
    
    // 3D 효과를 위해 앞/뒤에 3개씩 아이템 복제
    const displayItems = useMemo(() => {
        const lastThree = GAME_OPTIONS.slice(-3);
        const firstThree = GAME_OPTIONS.slice(0, 3);
        return [...lastThree, ...GAME_OPTIONS, ...firstThree];
    }, []);

    const totalRealItems = GAME_OPTIONS.length;
    const initialIndex = initialGame ? GAME_OPTIONS.findIndex(g => g.id === initialGame.id) + 3 : 3;

    const [currentIndex, setCurrentIndex] = useState(initialIndex);
    const [transitionEnabled, setTransitionEnabled] = useState(true);
    const [isMoving, setIsMoving] = useState(false);

    const currentGame = displayItems[currentIndex];
    
    const moveCarousel = (direction) => {
        if (isMoving) return;
        setIsMoving(true);
        setTransitionEnabled(true);
        setCurrentIndex(prev => prev + direction);
    };

    const handleTransitionEnd = () => {
        let newIndex = currentIndex;
        let shouldReset = false;

        if (currentIndex <= 2) {
            setTransitionEnabled(false); 
            setCurrentIndex(currentIndex + totalRealItems);
        } else if (currentIndex >= displayItems.length - 3) {
            setTransitionEnabled(false);
            setCurrentIndex(currentIndex - totalRealItems);
        }
        setIsMoving(false);
    };
    
    const currentOffset = CENTER_OFFSET - (currentIndex * MOVEMENT_UNIT);
    const transformStyle = {
        transform: `translateX(${currentOffset}px)`,
        transition: transitionEnabled ? 'transform 0.4s ease-in-out' : 'none',
    };

    const handleClose = () => {
        onClose();
    };

    const handleSelectGame = () => {
        if (onSelect) {
            const selectedGameInfo = GAME_OPTIONS.find(g => g.id === currentGame.id);
            if (selectedGameInfo) {
                onSelect(selectedGameInfo.id); 
            }
        }
        onClose(); 
    };
    
    // 🚨 여기서부터 상세 설정 모드 로직은 제거하고 캐러셀만 남기므로, 
    // isSettingMode 관련 코드는 제거합니다.

    return (
        <div className="modal-overlay minigame-modal-overlay" onClick={handleClose}>
            <div className="modal-content minigame-modal-content" onClick={e => e.stopPropagation()}>
                <button className="close-btn" onClick={handleClose}>&times;</button>
                <h2>미니게임 선택</h2>
                
                <div className="game-selection-view">
                    <div className="game-carousel">
                        <button className="carousel-arrow left" onClick={() => moveCarousel(-1)} disabled={isMoving}>&#9664;</button>
                        <div className="carousel-window">
                            <div 
                                className="carousel-track" 
                                style={transformStyle}
                                onTransitionEnd={handleTransitionEnd}
                            >
                                {displayItems.map((game, index) => (
                                    <div 
                                        key={index} 
                                        className={`game-card ${index === currentIndex ? 'center' : ''}`}
                                        onClick={() => { 
                                            if (index === currentIndex) handleSelectGame();
                                            else if (!isMoving) moveCarousel(index - currentIndex);
                                        }}
                                    >
                                        <div className={`game-image-placeholder ${game.img}`}></div> 
                                        <span className="game-name">{game.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <button className="carousel-arrow right" onClick={() => moveCarousel(1)} disabled={isMoving}>&#9654;</button>
                    </div>
                    <button className="primary-btn select-game-btn" onClick={handleSelectGame} disabled={isMoving}>이 게임 선택하기</button>
                </div>
            </div>
        </div>
    );
}
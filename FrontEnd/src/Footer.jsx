import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./css/Footer.css";

export default function Footer() {
  const [songs, setSongs] = useState([]);
  const [volume, setVolume] = useState(10); // 초기 볼륨
  const [volumeBeforeMute, setVolumeBeforeMute] = useState(10); // 음소거 전 볼륨 저장
  const [selectedSong, setSelectedSong] = useState(null);
  const audioRef = useRef(null);

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        const response = await axios.get("/api/v1/songs");
        const songData = response.data;
        setSongs(songData);
        if (songData && songData.length > 0) {
          setSelectedSong(songData[0]);
        }
      } catch (error) {
        console.error("BGM 목록을 불러오는 데 실패했습니다:", error);
        const tempSongs = [
          { id: 1, name: "BGM 1", src: "" },
          { id: 2, name: "BGM 2", src: "" },
          { id: 3, name: "BGM 3", src: "" },
          { id: 4, name: "BGM 4", src: "" },
          { id: 5, name: "BGM 5", src: "" },
        ];
        setSongs(tempSongs);
        setSelectedSong(tempSongs[0]);
      }
    };
    fetchSongs();
  }, []);

  // 볼륨 슬라이더 조절 핸들러
  const handleVolumeChange = (e) => {
    const newVolume = Number(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume / 100;
    }
    // 사용자가 슬라이더를 0 이상으로 움직이면 음소거 이전 볼륨 값도 업데이트
    if (newVolume > 0) {
      setVolumeBeforeMute(newVolume);
    }
  };
  
  // 아이콘 클릭 시 음소거/음소거 해제 토글 함수
  const toggleMute = () => {
    if (volume > 0) {
      setVolumeBeforeMute(volume); // 현재 볼륨 저장
      setVolume(0); // 음소거
      if (audioRef.current) audioRef.current.volume = 0;
    } else {
      // 음소거 해제 시, 이전에 저장된 볼륨 값으로 복원 (만약 0이었다면 10으로)
      const newVolume = volumeBeforeMute > 0 ? volumeBeforeMute : 10;
      setVolume(newVolume);
      if (audioRef.current) audioRef.current.volume = newVolume / 100;
    }
  };

  const getVolumeIconClassName = () => {
    if (Number(volume) === 0) return "fa-solid fa-volume-xmark";
    if (Number(volume) < 50) return "fa-solid fa-volume-low";
    return "fa-solid fa-volume-high";
  };

  const handleSongSelect = (song) => {
    setSelectedSong(song);
    console.log(`${song.name} 선택됨`);
  };

  return (
    <footer className="footer">
      {/* <audio ref={audioRef} /> */}
      <div className="music-player">
        <div className="volume-control">
          {/* 아이콘에 onClick 이벤트와 title 속성 추가 */}
          <i
            className={`${getVolumeIconClassName()} volume-icon`}
            onClick={toggleMute}
            title="음소거 토글"
          ></i>
          <input
            type="range"
            min="0"
            max="100"
            value={volume}
            onChange={handleVolumeChange}
            className="volume-slider"
          />
        </div>
        <div className="song-selection">
          <span className="selection-title">BGM:</span>
          {songs.map((song) => (
            <button
              key={song.id}
              className={`song-btn ${selectedSong?.id === song.id ? "active" : ""}`}
              onClick={() => handleSongSelect(song)}
            >
              {song.id}
            </button>
          ))}
        </div>
      </div>
      <div className="team-info">
        <p>Team FunRec</p>
      </div>
    </footer>
  );
}


// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Navbar from "./Navbar";
import Footer from "./Footer";

import Landing from "./Landing";
import Login from "./Login";
import SignUp from "./SignUp";
import LeaderBoard from "./LeaderBoard";
import CreateRoom from "./CreateRoom";
import FindData from "./FindData";
import Room from "./Room";
import RoomSetting from "./RoomSetting";
import MinigameDetail from "./MinigameDetail";
import SongGame_rec from "./SongGame_rec";
import SpeedQuiz from "./SpeedQuiz";
import SpeedWrite from "./SpeedWrite";

function App() {
  return (
    <Router>
      <Navbar />

      <main style={{ minHeight: "80vh" }}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/leaderboard" element={<LeaderBoard />} />
          <Route path="/create-room" element={<CreateRoom />} />
          <Route path="/find-data" element={<FindData />} />
          <Route path="/room/:roomId" element={<Room />} />
          <Route path="/room-setting" element={<RoomSetting />} />
          <Route path="/minigame/:id" element={<MinigameDetail />} />

          <Route path="/song-game" element={<SongGame_rec />} />
          <Route path="/speed-quiz" element={<SpeedQuiz />} />
          <Route path="/speed-write" element={<SpeedWrite />} />
        </Routes>
      </main>

      <Footer />
    </Router>
  );
}

export default App;

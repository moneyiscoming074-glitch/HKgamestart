
import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext';
import { AuthProvider } from './contexts/AuthContext';
import { Layout } from './components/Layout';

// Pages
import { Home } from './pages/Home';
import { CreateGame } from './pages/CreateGame';
import { Profile } from './pages/Profile';
import { GameDetails } from './pages/GameDetails';
import { Support } from './pages/Support';
import { Tournament } from './pages/Tournament';
import { TournamentDetails } from './pages/TournamentDetails';
import { Messenger } from './pages/Messenger';
import { CourtReleaseList } from './pages/CourtReleaseList';
import { CreateCourtRelease } from './pages/CreateCourtRelease';
import { CourtReleaseDetails } from './pages/CourtReleaseDetails';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <LanguageProvider>
        <HashRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/tournament" element={<Tournament />} />
              <Route path="/court-release" element={<CourtReleaseList />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/messenger" element={<Messenger />} />
            </Route>
            
            {/* Routes without Bottom Nav */}
            <Route path="/create" element={<CreateGame />} />
            <Route path="/create-release" element={<CreateCourtRelease />} />
            <Route path="/game/:id" element={<GameDetails />} />
            <Route path="/court-release/:id" element={<CourtReleaseDetails />} />
            <Route path="/tournament/:id" element={<TournamentDetails />} />
            <Route path="/support" element={<Support />} />
          </Routes>
        </HashRouter>
      </LanguageProvider>
    </AuthProvider>
  );
};

export default App;
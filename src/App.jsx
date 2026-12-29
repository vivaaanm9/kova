import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AppProvider, useApp } from './contexts/AppContext';
import { TopNav, SearchModal, Footer } from './components/navigation/ShellNav';
import { ToastContainer, CelebrationOverlay } from './components/common/UIPrimitives';

import { WelcomePage } from './pages/Welcome/WelcomePage';
import { HomePage } from './pages/Home/HomePage';
import { ExplorePage } from './pages/Explore/ExplorePage';
import { GamePage } from './pages/Game/GamePage';
import { ProfilePage } from './pages/Profile/ProfilePage';
import { StatisticsPage } from './pages/Statistics/StatisticsPage';
import { AchievementsPage } from './pages/Achievements/AchievementsPage';
import { StorePage } from './pages/Store/StorePage';
import { LeaderboardsPage } from './pages/Leaderboards/LeaderboardsPage';
import { HistoryPage } from './pages/History/HistoryPage';
import { SettingsPage } from './pages/Settings/SettingsPage';
import { AboutPage } from './pages/About/AboutPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function PageFrame({ children }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="flex-1"
    >
      {children}
    </motion.main>
  );
}

function AppShell() {
  const location = useLocation();
  const { state, toasts, dismissToast, celebration, dismissCelebration } = useApp();
  const isWelcome = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTop />
      {!isWelcome && <TopNav />}
      <SearchModal />

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/home" element={<PageFrame><HomePage /></PageFrame>} />
          <Route path="/explore" element={<PageFrame><ExplorePage /></PageFrame>} />
          <Route path="/play/:gameId" element={<PageFrame><GamePage /></PageFrame>} />
          <Route path="/profile" element={<PageFrame><ProfilePage /></PageFrame>} />
          <Route path="/statistics" element={<PageFrame><StatisticsPage /></PageFrame>} />
          <Route path="/achievements" element={<PageFrame><AchievementsPage /></PageFrame>} />
          <Route path="/store" element={<PageFrame><StorePage /></PageFrame>} />
          <Route path="/leaderboards" element={<PageFrame><LeaderboardsPage /></PageFrame>} />
          <Route path="/history" element={<PageFrame><HistoryPage /></PageFrame>} />
          <Route path="/settings" element={<PageFrame><SettingsPage /></PageFrame>} />
          <Route path="/about" element={<PageFrame><AboutPage /></PageFrame>} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </AnimatePresence>

      {!isWelcome && <Footer />}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <CelebrationOverlay
        celebration={celebration}
        effect={state.equippedItems?.effect || 'classic'}
        onDismiss={dismissCelebration}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AppProvider>
  );
}

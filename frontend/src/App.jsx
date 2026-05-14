import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import PixelNavbar from './components/Navbar';
import PixelFooter from './components/PixelFooter';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Intelligence from './pages/Intelligence';
import Hotspots from './pages/Hotspots';
import NotFound from './pages/NotFound';
import { PIXEL_CSS } from './pixel-theme';

// Pages that should NOT show the footer (full-screen map etc.)
const NO_FOOTER_ROUTES = ['/dashboard'];

function AnimatedRoutes() {
  const location = useLocation();
  const showFooter = !NO_FOOTER_ROUTES.includes(location.pathname);

  return (
    <>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/"             element={<Landing />}      />
          <Route path="/dashboard"    element={<Dashboard />}    />
          <Route path="/intelligence" element={<Intelligence />}  />
          <Route path="/hotspots"     element={<Hotspots />}     />
          <Route path="*"             element={<NotFound />}     />
        </Routes>
      </AnimatePresence>
      {showFooter && <PixelFooter />}
    </>
  );
}

export default function App() {
  return (
    <>
      <style>{PIXEL_CSS}</style>
      <Router>
        <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#00ff88', fontFamily: '"VT323", monospace' }}>
          <PixelNavbar />
          <AnimatedRoutes />
        </div>
      </Router>
    </>
  );
}

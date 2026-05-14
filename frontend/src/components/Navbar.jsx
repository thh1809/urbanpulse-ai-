import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const NAV_LINKS = [
  { to: '/',            label: '[HOME]'       },
  { to: '/dashboard',   label: '[BẢN ĐỒ]'    },
  { to: '/hotspots',    label: '[ĐIỂM NÓNG]'  },
  { to: '/intelligence', label: '[PHÂN TÍCH]' },
];

export default function PixelNavbar() {
  const location = useLocation();
  const [time, setTime] = useState('');
  const [places, setPlaces] = useState(null);

  // Live clock
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Fetch place count
  useEffect(() => {
    fetch('/api/v1/stats')
      .then(r => r.json())
      .then(d => setPlaces(d.total_places))
      .catch(() => {});
  }, []);

  // Dashboard has its own UI - hide on dashboard
  if (location.pathname === '/dashboard') return null;

  return (
    <header
      className="px-font fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a]"
      style={{ borderBottom: '4px solid #00ff88' }}
    >
      {/* Top ticker */}
      <div
        className="overflow-hidden py-1"
        style={{ background: '#00ff88', color: '#000', fontSize: '9px' }}
      >
        <div className="px-marquee px-font" style={{ fontSize: '9px' }}>
          ★ URBANPULSE AI — HỆ THỐNG GIÁM SÁT ĐÔ THỊ THỜI GIAN THỰC &nbsp;|&nbsp;
          {places ? `${places.toLocaleString()}+ ĐỊA ĐIỂM` : 'ĐANG TẢI...'} &nbsp;|&nbsp;
          TP.HCM ★ BÌNH DƯƠNG ★ ĐỒNG NAI &nbsp;|&nbsp;
          PHIÊN BẢN 2.0 BETA &nbsp;|&nbsp;
          DỮ LIỆU GOOGLE MAPS THỰC TẾ &nbsp;★&nbsp;
        </div>
      </div>

      {/* Main nav bar */}
      <nav className="flex items-center justify-between px-4 py-3">
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none' }}>
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 flex items-center justify-center"
              style={{ background: '#00ff88', color: '#000', fontSize: '14px', fontFamily: '"Press Start 2P",monospace' }}
            >
              UP
            </div>
            <span style={{ fontFamily: '"Press Start 2P",monospace', fontSize: '11px', color: '#00ff88' }}>
              URBAN<span style={{ color: '#ff9f0a' }}>PULSE</span>
            </span>
          </div>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-1 md:gap-4">
          {NAV_LINKS.map(link => {
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                style={{
                  fontFamily: '"Press Start 2P",monospace',
                  fontSize: '8px',
                  padding: '6px 10px',
                  color: active ? '#000' : '#00ff88',
                  background: active ? '#00ff88' : 'transparent',
                  border: '2px solid #00ff88',
                  textDecoration: 'none',
                  transition: 'all .05s',
                  boxShadow: active ? '3px 3px 0 #000' : 'none',
                }}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Status + clock */}
        <div className="hidden md:flex items-center gap-4" style={{ fontFamily: '"VT323",monospace', fontSize: '18px' }}>
          <span style={{ color: '#3a3a3a' }}>|</span>
          <span style={{ color: '#30d158' }}>
            <span
              className="inline-block w-2 h-2 mr-1 px-pulse"
              style={{ background: '#30d158', verticalAlign: 'middle' }}
            />
            SYS:OK
          </span>
          <span style={{ color: '#3a3a3a' }}>|</span>
          <span style={{ color: '#ff9f0a' }}>{time}</span>
        </div>
      </nav>
    </header>
  );
}

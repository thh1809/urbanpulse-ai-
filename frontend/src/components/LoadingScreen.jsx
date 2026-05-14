import React, { useState, useEffect } from 'react';

const BOOT_LINES = [
  '> INITIALIZING URBANPULSE_AI.SYS...',
  '> CONNECTING TO SUPABASE CLOUD...',
  '> LOADING F&B INTELLIGENCE ENGINE...',
  '> MAPPING 700+ BINH DUONG LOCATIONS...',
  '> CALIBRATING HEATMAP RENDERER...',
  '> SYSTEM READY ✓',
];

export default function LoadingScreen({ message = 'Đang kết nối...' }) {
  const [lines, setLines] = useState([]);
  const [dots, setDots] = useState('');

  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      if (i < BOOT_LINES.length) {
        setLines(prev => [...prev, BOOT_LINES[i]]);
        i++;
      } else {
        clearInterval(id);
      }
    }, 350);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setDots(d => d.length >= 3 ? '' : d + '.'), 400);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: '#0a0a0a', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      fontFamily: '"Press Start 2P", monospace',
    }}>
      {/* Scanlines */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,0,0,.25) 3px,rgba(0,0,0,.25) 4px)',
      }} />

      {/* Logo */}
      <div style={{ fontSize: 20, color: '#00ff88', textShadow: '0 0 20px #00ff88', marginBottom: 32, letterSpacing: 4 }}>
        URBAN<span style={{ color: '#ff9f0a' }}>PULSE</span>
        <span style={{ color: '#636366', fontSize: 10, marginLeft: 12 }}>v2.0</span>
      </div>

      {/* Terminal box */}
      <div style={{
        width: 480, border: '4px solid #00ff88', background: '#050a05',
        boxShadow: '0 0 30px #00ff8844, 6px 6px 0 #000',
      }}>
        <div style={{ background: '#00ff88', color: '#000', fontSize: 8, padding: '5px 12px' }}>
          BOOT_SEQUENCE.EXE
        </div>
        <div style={{ padding: '16px 20px', minHeight: 180 }}>
          {lines.map((line, i) => (
            <div key={i} style={{
              fontFamily: '"VT323", monospace', fontSize: 18,
              color: i === lines.length - 1 ? '#00ff88' : '#3a3a3a',
              marginBottom: 6,
              animation: 'fadeIn 0.2s ease',
            }}>
              {line}
            </div>
          ))}
          {lines.length < BOOT_LINES.length && (
            <div style={{ fontFamily: '"VT323", monospace', fontSize: 18, color: '#00ff88' }}>
              {dots}
            </div>
          )}
        </div>
      </div>

      {/* Note về cold start */}
      <div style={{ fontFamily: '"VT323", monospace', fontSize: 16, color: '#3a3a3a', marginTop: 20, textAlign: 'center' }}>
        {message}
        <br />
        <span style={{ color: '#1a1a1a', fontSize: 14 }}>Free-tier server wakes up in ~15s on first request</span>
      </div>
    </div>
  );
}

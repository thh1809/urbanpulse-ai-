import React from 'react';

const periods = [
  { id: 'morning', label: 'SÁNG',     time: '08:00', icon: '☀' },
  { id: 'noon',    label: 'TRƯA',     time: '12:00', icon: '🌤' },
  { id: 'evening', label: 'CHIỀU TỐI', time: '18:00', icon: '🌆' },
  { id: 'night',   label: 'ĐÊM',      time: '22:00', icon: '🌙' },
];

const px = { fontFamily: '"Press Start 2P", monospace' };
const vt = { fontFamily: '"VT323", monospace' };

export default function TimelineSlider({ activePeriod, setActivePeriod }) {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 20,
        width: '100%',
        maxWidth: '560px',
        padding: '0 16px',
      }}
    >
      <div
        style={{
          background: '#0a0a0a',
          border: '4px solid #00ff88',
          boxShadow: '4px 4px 0 #000',
          padding: '12px 16px',
        }}
      >
        {/* Title bar */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: 12, borderBottom: '2px solid #1a1a1a', paddingBottom: 8,
        }}>
          <span style={{ ...px, fontSize: '7px', color: '#00ff88' }}>TIMELINE.EXE</span>
          <span style={{ ...vt, fontSize: '14px', color: '#636366' }}>CHẾ ĐỘ MÔ PHỎNG</span>
        </div>

        {/* Period buttons */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }}>
          {periods.map(p => {
            const active = activePeriod === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setActivePeriod(p.id)}
                style={{
                  flex: 1,
                  background: active ? '#00ff88' : 'transparent',
                  border: `3px solid ${active ? '#00ff88' : '#1a1a1a'}`,
                  color: active ? '#000' : '#636366',
                  padding: '8px 4px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  boxShadow: active ? '3px 3px 0 #000' : 'none',
                  transition: 'all .05s',
                }}
              >
                <span style={{ fontSize: '18px' }}>{p.icon}</span>
                <span style={{ ...px, fontSize: '6px', color: active ? '#000' : '#636366' }}>
                  {p.label}
                </span>
                <span style={{ ...vt, fontSize: '14px', color: active ? '#000' : '#3a3a3a' }}>
                  {p.time}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

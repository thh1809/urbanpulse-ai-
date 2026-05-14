import React from 'react';
import { Link } from 'react-router-dom';

const COLS = [
  {
    title: '// NAVIGATION',
    links: [
      { to: '/',            label: '[HOME]'       },
      { to: '/dashboard',   label: '[BẢN ĐỒ]'    },
      { to: '/hotspots',    label: '[ĐIỂM NÓNG]'  },
      { to: '/intelligence', label: '[PHÂN TÍCH]' },
    ],
  },
  {
    title: '// DỮ LIỆU',
    links: [
      { to: '#', label: 'GOOGLE MAPS DATA' },
      { to: '#', label: 'OPENSTREETMAP'    },
      { to: '#', label: 'API ENDPOINT'     },
      { to: '#', label: 'THU THẬP TỰ ĐỘNG' },
    ],
  },
  {
    title: '// KHU VỰC',
    links: [
      { to: '#', label: 'TP. HỒ CHÍ MINH' },
      { to: '#', label: 'BÌNH DƯƠNG'       },
      { to: '#', label: 'ĐỒNG NAI'         },
      { to: '#', label: 'LONG AN'          },
    ],
  },
];

export default function PixelFooter() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="relative"
      style={{
        background: '#050a05',
        borderTop: '4px solid #00ff88',
        fontFamily: '"VT323", monospace',
        color: '#00ff88',
      }}
    >
      {/* Scanlines */}
      <div
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,0,0,0.15) 3px,rgba(0,0,0,0.15) 4px)',
          zIndex: 0,
        }}
      />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: '1400px', margin: '0 auto', padding: '40px 24px 24px' }}>

        {/* Top row */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '40px', marginBottom: '40px' }}>

          {/* Brand */}
          <div>
            <div style={{ fontFamily: '"Press Start 2P",monospace', fontSize: '14px', marginBottom: '16px' }}>
              URBAN<span style={{ color: '#ff9f0a' }}>PULSE</span>
              <span style={{ color: '#ff2d55' }}> AI</span>
            </div>
            <p style={{ fontSize: '18px', color: '#636366', lineHeight: 1.6, maxWidth: '280px' }}>
              Hệ thống giám sát và phân tích hoạt động F&B đô thị theo thời gian thực. Dữ liệu thực từ Google Maps.
            </p>
            <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
              {['GG_MAPS', 'OSM', 'PLAYWRIGHT'].map(t => (
                <span key={t} style={{
                  fontFamily: '"Press Start 2P",monospace',
                  fontSize: '7px',
                  padding: '4px 8px',
                  border: '2px solid #1a1a1a',
                  color: '#3a3a3a',
                }}>
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {COLS.map(col => (
            <div key={col.title}>
              <div style={{ fontFamily: '"Press Start 2P",monospace', fontSize: '8px', color: '#636366', marginBottom: '16px' }}>
                {col.title}
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {col.links.map(l => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      style={{
                        color: '#636366',
                        textDecoration: 'none',
                        fontSize: '18px',
                        transition: 'color .1s',
                      }}
                      onMouseEnter={e => e.target.style.color = '#00ff88'}
                      onMouseLeave={e => e.target.style.color = '#636366'}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* System status row */}
        <div
          style={{
            borderTop: '2px solid #1a1a1a',
            paddingTop: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ fontFamily: '"Press Start 2P",monospace', fontSize: '8px', color: '#3a3a3a' }}>
            © {year} URBANPULSE AI — ALL RIGHTS RESERVED
          </div>

          {/* System indicators */}
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', fontSize: '16px' }}>
            {[
              { label: 'DB',      color: '#30d158', status: 'ONLINE' },
              { label: 'API',     color: '#30d158', status: 'ONLINE' },
              { label: 'SCRAPER', color: '#ff9f0a', status: 'IDLE'   },
            ].map(s => (
              <span key={s.label} style={{ color: '#636366' }}>
                {s.label}:
                <span style={{ color: s.color, marginLeft: '4px' }}>■ {s.status}</span>
              </span>
            ))}
          </div>

          <div style={{ fontFamily: '"Press Start 2P",monospace', fontSize: '8px', color: '#3a3a3a' }}>
            v2.0.0-BETA
          </div>
        </div>

        {/* ASCII art bottom */}
        <div style={{ marginTop: '16px', color: '#1a1a1a', fontFamily: 'monospace', fontSize: '10px', letterSpacing: '2px', textAlign: 'center' }}>
          ████ ████ ████ ████ ████ ████ ████ ████ ████ ████ ████ ████
        </div>

      </div>
    </footer>
  );
}

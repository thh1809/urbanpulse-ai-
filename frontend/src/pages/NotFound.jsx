import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PIXEL_CSS } from '../pixel-theme';

const px = { fontFamily: '"Press Start 2P", monospace' };
const vt = { fontFamily: '"VT323", monospace' };

export default function NotFound() {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setFrame(f => (f + 1) % 4), 400);
    return () => clearInterval(id);
  }, []);

  const glitch = ['4', '0', '4'];
  const spinner = ['▖', '▘', '▝', '▗'][frame];

  return (
    <>
      <style>{PIXEL_CSS}</style>
      <div className="px-crt px-scanlines" style={{
        background: '#0a0a0a', color: '#ff2d55', minHeight: '100vh',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        paddingTop: '72px',
      }}>

        {/* Big 404 */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
          {glitch.map((ch, i) => (
            <div key={i} style={{
              ...px, fontSize: '72px', color: '#ff2d55',
              textShadow: `0 0 20px #ff2d55, ${i%2===0?'4px 0':'−4px 0'} 0 #00ff88`,
              lineHeight: 1,
              animation: `px-blink ${.8 + i*.2}s step-end infinite`,
            }}>
              {ch}
            </div>
          ))}
        </div>

        {/* Terminal box */}
        <div style={{ border: '4px solid #ff2d55', background: '#050a05', maxWidth: 480, width: '90%', boxShadow: '6px 6px 0 #000' }}>
          {/* Title bar */}
          <div style={{ background: '#ff2d55', color: '#000', ...px, fontSize: '8px', padding: '6px 10px', display: 'flex', justifyContent: 'space-between' }}>
            <span>ERROR.EXE</span>
            <span className="px-blink">■</span>
          </div>

          <div style={{ padding: 24 }}>
            <div style={{ ...vt, fontSize: '20px', color: '#636366', marginBottom: 4 }}>
              &gt; SYSTEM EXCEPTION CAUGHT
            </div>
            <div style={{ ...vt, fontSize: '20px', color: '#ff2d55', marginBottom: 16 }}>
              &gt; PAGE_NOT_FOUND :: 0xDEAD404
            </div>

            <div style={{ ...px, fontSize: '9px', color: '#ff2d55', lineHeight: 2, marginBottom: 20 }}>
              TRANG NÀY KHÔNG TỒN TẠI
            </div>
            <div style={{ ...vt, fontSize: '18px', color: '#636366', marginBottom: 24 }}>
              URL bạn đã nhập không khớp với bất kỳ route nào trong hệ thống.
              Hãy quay lại trang chủ hoặc kiểm tra lại đường dẫn.
            </div>

            {/* Spinner */}
            <div style={{ ...px, fontSize: '10px', color: '#636366', marginBottom: 20 }}>
              {spinner} ĐANG TÌM GIẢI PHÁP...
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: 10 }}>
              <Link to="/" style={{
                ...px, fontSize: '8px', padding: '10px 16px',
                background: '#00ff88', color: '#000',
                boxShadow: '3px 3px 0 #000', textDecoration: 'none',
                display: 'inline-block',
              }}>
                [HOME]
              </Link>
              <Link to="/dashboard" style={{
                ...px, fontSize: '8px', padding: '10px 16px',
                background: 'transparent', color: '#00ff88',
                border: '3px solid #00ff88', boxShadow: '3px 3px 0 #000',
                textDecoration: 'none', display: 'inline-block',
              }}>
                [BẢN ĐỒ]
              </Link>
            </div>
          </div>
        </div>

        {/* ASCII bottom */}
        <div style={{ ...px, fontSize: '8px', color: '#1a1a1a', marginTop: 32, letterSpacing: 4 }}>
          URBANPULSE_AI — v2.0.0
        </div>

      </div>
    </>
  );
}

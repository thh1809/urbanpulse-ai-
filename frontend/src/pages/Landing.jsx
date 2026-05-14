import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { PIXEL_CSS } from '../pixel-theme';

const LEVEL_COLOR = { PACKED: '#ff2d55', BUSY: '#ff9f0a', MEDIUM: '#30d158', LOW: '#636366' };
const LEVEL_LABEL = { PACKED: 'RẤT ĐÔNG', BUSY: 'ĐÔNG ĐÚC', MEDIUM: 'BÌNH THƯỜNG', LOW: 'THƯA VẮNG' };
const CAT_LABEL   = { cafe: 'CAFE', restaurant: 'NHÀ HÀNG', bar: 'BAR', unknown: '???' };

// --- Typewriter hook ---
function useTypewriter(text, speed = 50) {
  const [out, setOut] = useState('');
  useEffect(() => {
    setOut('');
    let i = 0;
    const id = setInterval(() => {
      setOut(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return out;
}

// --- Pixel Grid Map ---
const COLS = 26, ROWS = 12;
const DEMO_SPOTS = [
  { c:6,  r:3, lv:'PACKED' }, { c:11, r:5, lv:'BUSY'   },
  { c:17, r:2, lv:'PACKED' }, { c:21, r:7, lv:'BUSY'   },
  { c:4,  r:8, lv:'MEDIUM' }, { c:14, r:9, lv:'MEDIUM' },
  { c:23, r:4, lv:'LOW'    }, { c:9,  r:1, lv:'BUSY'   },
];

function PixelMap() {
  const [tick, setTick] = useState(0);
  useEffect(() => { const id = setInterval(() => setTick(t => t+1), 700); return () => clearInterval(id); }, []);
  const cw = 100 / COLS, rh = 100 / ROWS;
  return (
    <div style={{ position:'relative', width:'100%', height:'100%', background:'#020802', imageRendering:'pixelated' }}>
      <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity:.15 }}>
        {Array.from({length:COLS+1},(_,i)=><line key={`v${i}`} x1={`${i*cw}%`} y1="0" x2={`${i*cw}%`} y2="100%" stroke="#00ff88" strokeWidth=".5"/>)}
        {Array.from({length:ROWS+1},(_,i)=><line key={`h${i}`} x1="0" y1={`${i*rh}%`} x2="100%" y2={`${i*rh}%`} stroke="#00ff88" strokeWidth=".5"/>)}
      </svg>
      {DEMO_SPOTS.map((s,i) => {
        const col = LEVEL_COLOR[s.lv];
        const pulse = i%2 === tick%2;
        return (
          <div key={i} style={{
            position:'absolute', left:`${s.c*cw}%`, top:`${s.r*rh}%`,
            width:`${cw*2.5}%`, height:`${rh*2.5}%`,
            background: col, opacity: pulse ? 1 : 0.4,
            boxShadow: pulse ? `0 0 14px 4px ${col}99` : 'none',
            transition: 'opacity .3s, box-shadow .3s',
          }}/>
        );
      })}
      <div style={{
        position:'absolute', inset:0, pointerEvents:'none',
        background:'repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,0,0,.25) 3px,rgba(0,0,0,.25) 4px)',
      }}/>
    </div>
  );
}

export default function Landing() {
  const [stats,   setStats]   = useState(null);
  const [hotIdx,  setHotIdx]  = useState(0);
  const headline = useTypewriter('NHÌN THẤY NHỊP SỐNG ĐÔ THỊ', 55);

  useEffect(() => {
    fetch('/api/v1/stats').then(r=>r.json()).then(setStats).catch(()=>{});
  }, []);

  useEffect(() => {
    const id = setInterval(() => setHotIdx(i => i + 1), 2800);
    return () => clearInterval(id);
  }, []);

  const spots    = stats?.top_hotspots || [];
  const curSpot  = spots.length ? spots[hotIdx % spots.length] : null;

  const px = { fontFamily:'"Press Start 2P",monospace' };
  const vt = { fontFamily:'"VT323",monospace' };

  return (
    <>
      <style>{PIXEL_CSS}</style>

      {/* Full-page CRT + scanlines wrapper */}
      <div className="px-crt px-scanlines" style={{ background:'#0a0a0a', color:'#00ff88', minHeight:'100vh', paddingTop:'72px' }}>

        {/* ── HERO ── */}
        <section style={{ maxWidth:'1400px', margin:'0 auto', padding:'32px 24px 24px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:'24px', alignItems:'start' }}>

          {/* LEFT: Terminal */}
          <div>
            {/* Terminal window */}
            <div className="px-box" style={{ marginBottom:'20px' }}>
              {/* Title bar */}
              <div style={{ background:'#00ff88', color:'#000', ...px, fontSize:'9px', padding:'6px 12px', display:'flex', alignItems:'center', gap:'8px' }}>
                <span style={{ width:10,height:10, background:'#ff2d55', display:'inline-block' }}/>
                <span style={{ width:10,height:10, background:'#ff9f0a', display:'inline-block' }}/>
                <span style={{ width:10,height:10, background:'#30d158', display:'inline-block' }}/>
                <span style={{ marginLeft:8 }}>URBANPULSE_TERMINAL.EXE</span>
              </div>
              <div style={{ padding:'24px' }}>
                <div style={{ ...vt, fontSize:'18px', color:'#636366', marginBottom:4 }}>&gt; BOOT CITY_AI.SYS...</div>
                <div style={{ ...vt, fontSize:'18px', color:'#636366', marginBottom:16 }}>
                  &gt; GRID CONNECTED... <span style={{color:'#30d158'}}>[ OK ]</span>
                </div>
                <h1 style={{ ...px, fontSize:'16px', lineHeight:2, color:'#00ff88', marginBottom:8 }}>
                  {headline}<span className="px-blink" style={{color:'#ff9f0a'}}>_</span>
                </h1>
                <p style={{ ...vt, fontSize:'20px', color:'#636366', maxWidth:'380px', lineHeight:1.5, marginTop:12 }}>
                  Phân tích <span style={{color:'#ff9f0a'}}>{stats ? stats.total_places.toLocaleString() : '...'}</span> địa
                  điểm F&B thời gian thực. Xem ngay khu vực nào đang sôi động nhất tối nay.
                </p>
                <div style={{ display:'flex', gap:12, marginTop:24, flexWrap:'wrap' }}>
                  <Link to="/dashboard" className="px-btn px-btn-green">▶ KHỞI ĐỘNG</Link>
                  <Link to="/hotspots"  className="px-btn px-btn-ghost">? ĐIỂM NÓNG</Link>
                </div>
              </div>
            </div>

            {/* Stat grid */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              {[
                { label:'TỔNG ĐỊA ĐIỂM', val: stats ? `${stats.total_places.toLocaleString()}+` : '...', col:'#00ff88' },
                { label:'CAFE & TRÀ SỮA', val: stats ? stats.cafe_count.toLocaleString() : '...', col:'#ff9f0a' },
                { label:'NHÀ HÀNG',       val: stats ? stats.restaurant_count.toLocaleString() : '...', col:'#ff2d55' },
                { label:'BAR & CLUB',     val: stats ? stats.bar_count.toLocaleString() : '...', col:'#bf5af2' },
              ].map(s => (
                <div key={s.label} className="px-box" style={{ borderColor:s.col, padding:'16px' }}>
                  <div style={{ ...px, fontSize:'7px', color:s.col, opacity:.6, marginBottom:8 }}>{s.label}</div>
                  <div style={{ ...px, fontSize:'18px', color:s.col, textShadow:`0 0 10px ${s.col}` }}>{s.val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Map + Live Hotspot */}
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>

            {/* Map */}
            <div className="px-box" style={{ height:280, overflow:'hidden' }}>
              <div style={{ background:'#00ff88', color:'#000', ...px, fontSize:'9px', padding:'5px 12px', display:'flex', justifyContent:'space-between' }}>
                <span>MAP_VIEWER.EXE</span>
                <span className="px-blink">● REC</span>
              </div>
              <div style={{ height:'calc(100% - 28px)', position:'relative' }}>
                <PixelMap />
              </div>
            </div>

            {/* Legend */}
            <div className="px-box px-box-muted" style={{ padding:'10px 16px', display:'flex', gap:16, flexWrap:'wrap' }}>
              {Object.entries(LEVEL_COLOR).map(([k,c]) => (
                <span key={k} style={{ ...vt, fontSize:'16px', color:c, display:'flex', alignItems:'center', gap:6 }}>
                  <span style={{ width:12, height:12, background:c, display:'inline-block' }}/>{LEVEL_LABEL[k]}
                </span>
              ))}
            </div>

            {/* Live hotspot card */}
            <div className="px-box px-box-red" style={{ flex:1 }}>
              <div style={{ background:'#ff2d55', color:'#fff', ...px, fontSize:'9px', padding:'5px 12px', display:'flex', justifyContent:'space-between' }}>
                <span>HOTSPOT_LIVE.DAT</span>
                <span className="px-blink">▶ LIVE</span>
              </div>
              <div style={{ padding:'16px' }}>
                {!curSpot ? (
                  <div style={{ ...vt, color:'#636366', fontSize:'20px', textAlign:'center', padding:'16px 0' }}>ĐANG KẾT NỐI...</div>
                ) : (
                  <motion.div key={hotIdx} initial={{opacity:0,x:10}} animate={{opacity:1,x:0}} transition={{duration:.25}}>
                    <div style={{ ...vt, fontSize:'24px', color:'#fff', marginBottom:4, overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis' }}>
                      {curSpot.name}
                    </div>
                    <div style={{ display:'flex', gap:12, marginBottom:12, flexWrap:'wrap' }}>
                      <span style={{ ...vt, fontSize:'18px', color:LEVEL_COLOR[curSpot.activity_level] }}>
                        ■ {LEVEL_LABEL[curSpot.activity_level]}
                      </span>
                      <span style={{ ...vt, fontSize:'18px', color:'#ff9f0a' }}>★ {curSpot.rating}</span>
                      <span style={{ ...vt, fontSize:'18px', color:'#636366' }}>{CAT_LABEL[curSpot.category]}</span>
                    </div>
                    <div style={{ height:10, background:'#1a0005', marginBottom:6 }}>
                      <div className="px-bar" style={{
                        height:'100%', width:`${curSpot.activity_score}%`,
                        background: LEVEL_COLOR[curSpot.activity_level],
                        boxShadow: `0 0 8px ${LEVEL_COLOR[curSpot.activity_level]}`,
                      }}/>
                    </div>
                    <div style={{ ...px, fontSize:'8px', color:'#636366' }}>SCORE: {curSpot.activity_score}/100</div>
                    <div style={{ display:'flex', gap:6, marginTop:12, justifyContent:'center' }}>
                      {spots.slice(0,5).map((_,i) => (
                        <span key={i} style={{ width:10,height:10, display:'inline-block', cursor:'pointer',
                          background: i === hotIdx%spots.length ? '#ff2d55' : '#333' }}
                          onClick={()=>setHotIdx(i)}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ── FEATURE CARDS ── */}
        <section style={{ maxWidth:'1400px', margin:'0 auto', padding:'8px 24px 40px' }}>
          <div style={{ ...px, fontSize:'9px', color:'#3a3a3a', marginBottom:16 }}>// TÍNH NĂNG HỆ THỐNG</div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12 }}>
            {[
              { tag:'HEATMAP',   col:'#ff2d55', title:'Bản đồ Nhiệt\nThời Gian Thực', desc:'Trực quan hoá mật độ hoạt động theo sáng/trưa/tối/khuya.', img:'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=400&auto=format&fit=crop' },
              { tag:'NIGHTLIFE', col:'#bf5af2', title:'Bar & Nightlife\nTop Tuần', desc:'Quán bar, club đang nóng nhất khu vực.', img:'https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=400&auto=format&fit=crop' },
              { tag:'CAFE_TREND',col:'#ff9f0a', title:'Xu hướng Cafe\nTháng Này', desc:'Cafe đang trending, mới nổi, được check-in nhiều nhất.', img:'https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=400&auto=format&fit=crop' },
              { tag:'INSIGHT',   col:'#00ff88', title:'Báo cáo F&B\nThị Trường', desc:'Phân tích dữ liệu tổng hợp, phát hiện cơ hội kinh doanh.', img:null },
            ].map((card,i) => (
              <motion.div key={card.tag}
                initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.1+i*.1}}
                className="px-hover"
                style={{ border:`4px solid ${card.col}`, background:'#050a05', cursor:'pointer' }}
              >
                <div style={{ height:120, overflow:'hidden', position:'relative', background:'#020802' }}>
                  {card.img
                    ? <img src={card.img} alt={card.tag} style={{ width:'100%', height:'100%', objectFit:'cover', opacity:.55, filter:'saturate(.5) contrast(1.2)', imageRendering:'pixelated' }} />
                    : <div style={{ width:'100%',height:'100%', display:'flex', alignItems:'center', justifyContent:'center', ...px, fontSize:'10px', color:card.col, opacity:.2 }}>DATA</div>
                  }
                  <div style={{ position:'absolute', inset:0, background:'repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,0,0,.3) 3px,rgba(0,0,0,.3) 4px)' }}/>
                  <div style={{ position:'absolute', top:8, left:8, ...px, fontSize:'7px', padding:'3px 8px',
                    background:card.col, color: card.col==='#00ff88'||card.col==='#ff9f0a' ? '#000':'#fff' }}>
                    {card.tag}
                  </div>
                </div>
                <div style={{ padding:'12px' }}>
                  <div style={{ ...px, fontSize:'8px', color:card.col, lineHeight:1.8, whiteSpace:'pre-line', marginBottom:8 }}>{card.title}</div>
                  <p style={{ ...vt, fontSize:'17px', color:'#636366', lineHeight:1.4 }}>{card.desc}</p>
                  <div style={{ ...vt, fontSize:'17px', color:card.col, marginTop:8 }}>[KHÁM PHÁ →]</div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── CTA BANNER ── */}
        <section style={{ borderTop:'4px solid #00ff88', background:'#050a05', padding:'32px 24px' }}>
          <div style={{ maxWidth:'1400px', margin:'0 auto', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:16 }}>
            <div>
              <div style={{ ...px, fontSize:'14px', color:'#00ff88', marginBottom:8 }}>READY PLAYER ONE?</div>
              <div style={{ ...vt, fontSize:'22px', color:'#636366' }}>
                Mở bản đồ và khám phá {stats ? stats.total_places.toLocaleString() : '...'} địa điểm ngay bây giờ.
              </div>
            </div>
            <Link to="/dashboard" className="px-btn px-btn-green" style={{ fontSize:'12px', padding:'14px 28px' }}>
              ▶ PRESS START
            </Link>
          </div>
        </section>

      </div>
    </>
  );
}

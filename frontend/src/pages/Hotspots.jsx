import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { PIXEL_CSS } from '../pixel-theme';

const LEVEL_COLOR = { PACKED:'#ff2d55', BUSY:'#ff9f0a', MEDIUM:'#30d158', LOW:'#636366' };
const LEVEL_LABEL = { PACKED:'RẤT ĐÔNG', BUSY:'ĐÔNG ĐÚC', MEDIUM:'BÌNH THƯỜNG', LOW:'THƯA VẮNG' };
const CAT_LABEL   = { cafe:'CAFE', restaurant:'NHÀ HÀNG', bar:'BAR', unknown:'???' };

const DEMO_DATA = [
  { rank:1, name:'THẢO ĐIỀN', area:'TP. THỦ ĐỨC', metric:'+45%', level:'PACKED', desc:'Bùng nổ cafe nghệ thuật & concept bar.' },
  { rank:2, name:'PHÚ NHUẬN', area:'PHÚ NHUẬN',   metric:'+32%', level:'BUSY',   desc:'Mật độ cao specialty coffee đang chuyển đến.' },
  { rank:3, name:'BÌNH THẠNH', area:'BÌNH THẠNH',  metric:'+28%', level:'BUSY',   desc:'Quán ăn đêm và tiệm bánh nhỏ sầm uất.' },
  { rank:4, name:'QUẬN 4',    area:'QUẬN 4',       metric:'+15%', level:'MEDIUM', desc:'Hidden cocktail bar cao cấp đang lan rộng.' },
  { rank:5, name:'BÙI VIỆN', area:'QUẬN 1',        metric:'+22%', level:'PACKED', desc:'Đường bar nổi tiếng nhất Sài Gòn.' },
];

export default function Hotspots() {
  const [stats, setStats]     = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch('/api/v1/stats').then(r=>r.json()).then(setStats).catch(()=>{});
  }, []);

  const topSpots = stats?.top_hotspots || [];
  const displayList = topSpots.length > 0
    ? topSpots.map((s,i) => ({ rank:i+1, name:s.name, area:CAT_LABEL[s.category]||'?', metric:`${s.trend_momentum>0?'+':''}${s.trend_momentum}%`, level:s.activity_level, score:s.activity_score, rating:s.rating, desc:`Mức hoạt động: ${s.activity_score}/100 — đánh giá ★${s.rating}` }))
    : DEMO_DATA;

  const px = { fontFamily:'"Press Start 2P",monospace' };
  const vt = { fontFamily:'"VT323",monospace' };

  return (
    <>
      <style>{PIXEL_CSS}</style>
      <div className="px-crt px-scanlines" style={{ background:'#0a0a0a', color:'#00ff88', minHeight:'100vh', paddingTop:'88px' }}>

        {/* Header */}
        <section style={{ maxWidth:'1000px', margin:'0 auto', padding:'32px 24px 24px' }}>
          <div style={{ ...px, fontSize:'8px', color:'#636366', marginBottom:12 }}>
            // ĐIỂM NÓNG HỆ THỐNG — DỮ LIỆU THỰC TẾ
          </div>
          <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:16, flexWrap:'wrap', marginBottom:32 }}>
            <div>
              <h1 style={{ ...px, fontSize:'20px', color:'#ff2d55', textShadow:'0 0 12px #ff2d55', lineHeight:1.8, margin:0 }}>
                TOP ĐIỂM NÓNG
              </h1>
              <p style={{ ...vt, fontSize:'20px', color:'#636366', marginTop:8 }}>
                Xếp hạng theo mức độ hoạt động thực tế — cập nhật liên tục
              </p>
            </div>
            <div style={{ display:'flex', gap:12 }}>
              {[
                { label:'TỔNG', val:displayList.length, col:'#00ff88' },
                { label:'NÓNG', val:displayList.filter(d=>d.level==='PACKED'||d.level==='BUSY').length, col:'#ff2d55' },
              ].map(s=>(
                <div key={s.label} style={{ border:`4px solid ${s.col}`, padding:'8px 16px', background:'#050a05', textAlign:'center' }}>
                  <div style={{ ...px, fontSize:'6px', color:s.col, opacity:.6, marginBottom:4 }}>{s.label}</div>
                  <div style={{ ...px, fontSize:'20px', color:s.col }}>{s.val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* List */}
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {displayList.map((spot, i) => {
              const col = LEVEL_COLOR[spot.level] || '#636366';
              const active = selected === i;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity:0, x:-30 }}
                  animate={{ opacity:1, x:0 }}
                  transition={{ delay:i*.08, type:'spring', stiffness:120 }}
                  onClick={() => setSelected(active ? null : i)}
                  style={{
                    border:`4px solid ${active ? col : '#1a1a1a'}`,
                    background: active ? `${col}11` : '#050a05',
                    cursor:'pointer',
                    transition:'border-color .1s, background .1s',
                    boxShadow: active ? `4px 4px 0 ${col}44` : 'none',
                  }}
                >
                  {/* Main row */}
                  <div style={{ display:'flex', alignItems:'center', padding:'16px', gap:16 }}>
                    {/* Rank */}
                    <div style={{ ...px, fontSize:'18px', color:col, opacity:.5, width:40, textAlign:'center', flexShrink:0 }}>
                      {String(spot.rank).padStart(2,'0')}
                    </div>

                    {/* Name + area */}
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ ...px, fontSize:'11px', color:'#fff', marginBottom:4, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {spot.name}
                      </div>
                      <div style={{ ...vt, fontSize:'17px', color:'#636366' }}>{spot.area}</div>
                    </div>

                    {/* Level badge */}
                    <div style={{ border:`3px solid ${col}`, padding:'4px 10px', background:`${col}22`, flexShrink:0 }}>
                      <span style={{ ...px, fontSize:'7px', color:col }}>{LEVEL_LABEL[spot.level]||spot.level}</span>
                    </div>

                    {/* Metric */}
                    <div style={{ textAlign:'right', flexShrink:0 }}>
                      <div style={{ ...px, fontSize:'14px', color:col }}>{spot.metric}</div>
                      {spot.rating && <div style={{ ...vt, fontSize:'16px', color:'#ff9f0a' }}>★ {spot.rating}</div>}
                    </div>

                    {/* Arrow */}
                    <div style={{ ...px, fontSize:'10px', color:col, transform:`rotate(${active?'90deg':'0deg'})`, transition:'transform .2s', flexShrink:0 }}>▶</div>
                  </div>

                  {/* Expanded detail */}
                  {active && (
                    <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} style={{ borderTop:`2px solid ${col}22`, padding:'12px 16px 16px 72px' }}>
                      {/* Activity bar */}
                      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:8 }}>
                        <span style={{ ...px, fontSize:'7px', color:'#636366', flexShrink:0 }}>ACTIVITY</span>
                        <div style={{ flex:1, height:10, background:'#0a0a0a' }}>
                          <div className="px-bar" style={{ height:'100%', width:`${spot.score||50}%`, background:col, boxShadow:`0 0 8px ${col}` }}/>
                        </div>
                        <span style={{ ...px, fontSize:'8px', color:col }}>{spot.score||50}/100</span>
                      </div>
                      <p style={{ ...vt, fontSize:'18px', color:'#636366', margin:0 }}>{spot.desc}</p>
                      <Link to="/dashboard" style={{ display:'inline-block', marginTop:10 }}>
                        <span className="px-btn px-btn-ghost" style={{ fontSize:'8px', padding:'6px 14px', borderColor:col, color:col }}>
                          XEM TRÊN BẢN ĐỒ →
                        </span>
                      </Link>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* CTA */}
          <div style={{ textAlign:'center', marginTop:40 }}>
            <Link to="/dashboard" className="px-btn px-btn-green" style={{ fontSize:'11px', padding:'14px 32px' }}>
              ▶ MỞ BẢN ĐỒ TRỰC TIẾP
            </Link>
          </div>
        </section>

      </div>
    </>
  );
}

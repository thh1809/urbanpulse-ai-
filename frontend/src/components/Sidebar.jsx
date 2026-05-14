import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const activityByHour = [
  { t:'06:00', v:25 }, { t:'08:00', v:55 }, { t:'10:00', v:70 },
  { t:'12:00', v:82 }, { t:'14:00', v:55 }, { t:'16:00', v:48 },
  { t:'18:00', v:72 }, { t:'20:00', v:95 }, { t:'22:00', v:100 }, { t:'00:00', v:65 },
];

const LEVEL_COLOR = { PACKED:'#ff2d55', BUSY:'#ff9f0a', MEDIUM:'#30d158', LOW:'#636366' };
const LEVEL_LABEL = { PACKED:'RẤT ĐÔNG', BUSY:'ĐÔNG ĐÚC', MEDIUM:'BÌNH THƯỜNG', LOW:'THƯA VẮNG' };
const CAT_LABEL   = { cafe:'CAFE', restaurant:'NHÀ HÀNG', bar:'BAR' };

const px = { fontFamily:'"Press Start 2P",monospace' };
const vt = { fontFamily:'"VT323",monospace' };

export default function Sidebar({ hotspotData = [], activeFilter }) {
  const [tab,       setTab]     = useState('stats');
  const [stats,     setStats]   = useState(null);
  const [search,    setSearch]  = useState('');
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    fetch('/api/v1/stats').then(r => r.json()).then(setStats).catch(() => {});
  }, []);

  const filtered = search.trim()
    ? hotspotData.filter(h => h.name?.toLowerCase().includes(search.toLowerCase())).slice(0, 6)
    : [];

  const topSpots = [...hotspotData].sort((a, b) => b.activity_score - a.activity_score).slice(0, 6);

  const avgActivity = hotspotData.length
    ? Math.round(hotspotData.reduce((s, h) => s + h.activity_score, 0) / hotspotData.length) : 0;
  const avgMomentum = hotspotData.length
    ? (hotspotData.reduce((s, h) => s + h.trend_momentum, 0) / hotspotData.length).toFixed(1) : 0;

  const box = (col = '#00ff88') => ({
    border: `3px solid ${col}`,
    background: '#050a05',
  });

  return (
    <>
      {/* Toggle button when collapsed */}
      {collapsed && (
        <button
          onClick={() => setCollapsed(false)}
          style={{
            position: 'absolute', top: 60, left: 12, zIndex: 25,
            background: '#00ff88', border: 'none', color: '#000',
            fontFamily: '"Press Start 2P",monospace', fontSize: 7,
            padding: '6px 8px', cursor: 'pointer',
            boxShadow: '3px 3px 0 #000',
          }}
        >
          ▶ PANEL
        </button>
      )}

    <div
      style={{
        position: 'absolute',
        top: 52,
        left: 12,
        zIndex: 20,
        width: 300,
        maxHeight: 'calc(100vh - 80px)',
        overflowY: 'auto',
        background: '#0a0a0a',
        border: '4px solid #00ff88',
        boxShadow: '6px 6px 0 #000',
        display: collapsed ? 'none' : 'flex',
        flexDirection: 'column',
        pointerEvents: 'auto',
      }}
    >
      {/* Title bar with collapse button */}
      <div style={{ background: '#00ff88', color: '#000', ...px, fontSize: '8px', padding: '6px 10px', flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>SIDEBAR.EXE</span>
        <button
          onClick={() => setCollapsed(true)}
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: '"Press Start 2P",monospace', fontSize: 7, color: '#000' }}
        >◀ HIDE</button>
      </div>

      {/* Search */}
      <div style={{ padding:'10px', borderBottom:'2px solid #1a1a1a', flexShrink:0 }}>
        <div style={{ display:'flex', alignItems:'center', border:'2px solid #1a1a1a', background:'#050a05' }}>
          <span style={{ ...vt, fontSize:'18px', color:'#636366', padding:'0 8px' }}>▷</span>
          <input
            value={search}
            onChange={e=>setSearch(e.target.value)}
            placeholder="TÌM KIẾM QUÁN..."
            style={{
              flex:1, background:'transparent', border:'none', outline:'none',
              ...vt, fontSize:'18px', color:'#00ff88', padding:'6px 4px',
            }}
          />
        </div>
        {filtered.length > 0 && (
          <div style={{ border:'2px solid #1a1a1a', marginTop:4 }}>
            {filtered.map(h => (
              <div key={h.id} style={{ display:'flex', gap:8, padding:'6px 8px', borderBottom:'1px solid #1a1a1a', alignItems:'center' }}>
                {h.image_url && <img src={h.image_url} alt="" style={{ width:28, height:28, objectFit:'cover', flexShrink:0, filter:'saturate(.6)' }}/>}
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ ...vt, fontSize:'16px', color:'#fff', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{h.name}</div>
                  <div style={{ ...vt, fontSize:'14px', color:LEVEL_COLOR[h.activity_level]||'#636366' }}>{LEVEL_LABEL[h.activity_level]||h.activity_level}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', borderBottom:'2px solid #1a1a1a', flexShrink:0 }}>
        {[['stats','THỐNG KÊ'], ['top','TOP NÓNG']].map(([id, label]) => (
          <button key={id} onClick={()=>setTab(id)} style={{
            flex:1, ...px, fontSize:'6px', padding:'8px 4px', border:'none', cursor:'pointer',
            background: tab===id ? '#00ff88' : 'transparent',
            color: tab===id ? '#000' : '#636366',
            borderBottom: tab===id ? 'none' : '2px solid #1a1a1a',
          }}>
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding:10, flex:1, overflowY:'auto' }}>

        {tab === 'stats' ? (
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {/* Activity + Momentum */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
              <div style={{ ...box(), padding:10 }}>
                <div style={{ ...px, fontSize:'6px', color:'#636366', marginBottom:4 }}>HOẠT ĐỘNG</div>
                <div style={{ ...px, fontSize:'18px', color:'#00ff88' }}>
                  {avgActivity}<span style={{ fontSize:'10px', color:'#3a3a3a' }}>/100</span>
                </div>
                <div style={{ ...vt, fontSize:'13px', color:'#3a3a3a', marginTop:2 }}>{hotspotData.length.toLocaleString()} nơi</div>
              </div>
              <div style={{ ...box(Number(avgMomentum)>0?'#30d158':'#ff2d55'), padding:10 }}>
                <div style={{ ...px, fontSize:'6px', color:'#636366', marginBottom:4 }}>ĐÀ TĂNG</div>
                <div style={{ ...px, fontSize:'18px', color: Number(avgMomentum)>0?'#30d158':'#ff2d55' }}>
                  {Number(avgMomentum)>0?'+':''}{avgMomentum}<span style={{ fontSize:'10px' }}>%</span>
                </div>
              </div>
            </div>

            {/* Category counts */}
            {stats && (
              <div style={{ ...box(), padding:10 }}>
                <div style={{ ...px, fontSize:'6px', color:'#636366', marginBottom:8 }}>DỮ LIỆU THỰC</div>
                {[
                  { label:'CAFE',       val:stats.cafe_count,       col:'#ff9f0a', pct: Math.round(stats.cafe_count/stats.total_places*100) },
                  { label:'NHÀ HÀNG',  val:stats.restaurant_count, col:'#ff2d55', pct: Math.round(stats.restaurant_count/stats.total_places*100) },
                  { label:'BAR',        val:stats.bar_count,        col:'#bf5af2', pct: Math.round(stats.bar_count/stats.total_places*100) },
                ].map(s => (
                  <div key={s.label} style={{ marginBottom:8 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', ...vt, fontSize:'16px', marginBottom:3 }}>
                      <span style={{ color:s.col }}>{s.label}</span>
                      <span style={{ color:'#636366' }}>{s.val.toLocaleString()}</span>
                    </div>
                    <div style={{ height:6, background:'#1a1a1a' }}>
                      <div style={{ height:'100%', width:`${s.pct}%`, background:s.col, boxShadow:`0 0 6px ${s.col}` }}/>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Chart */}
            <div style={{ ...box(), padding:10 }}>
              <div style={{ ...px, fontSize:'6px', color:'#636366', marginBottom:8 }}>LƯU LƯỢNG THEO GIỜ</div>
              <div style={{ height:110 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activityByHour} margin={{top:5,right:0,left:-25,bottom:0}}>
                    <defs>
                      <linearGradient id="sgGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00ff88" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#00ff88" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="2 4" stroke="#1a1a1a" vertical={false}/>
                    <XAxis dataKey="t" stroke="#3a3a3a" fontSize={9} tickLine={false} axisLine={false}/>
                    <YAxis stroke="#3a3a3a" fontSize={9} tickLine={false} axisLine={false}/>
                    <Tooltip
                      contentStyle={{ background:'#050a05', border:'2px solid #00ff88', borderRadius:0, fontFamily:'"VT323",monospace', fontSize:14 }}
                      itemStyle={{ color:'#00ff88' }}
                    />
                    <Area type="stepAfter" dataKey="v" stroke="#00ff88" strokeWidth={2} fill="url(#sgGrad)"/>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

        ) : (
          /* Top hotspots tab */
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            <div style={{ ...vt, fontSize:'15px', color:'#3a3a3a', marginBottom:4 }}>XẾP HẠNG HOẠT ĐỘNG NGAY LÚC NÀY</div>
            {topSpots.length === 0 ? (
              <div style={{ ...vt, fontSize:'18px', color:'#3a3a3a', textAlign:'center', padding:16 }}>ĐANG TẢI...</div>
            ) : topSpots.map((spot, i) => {
              const col = LEVEL_COLOR[spot.activity_level] || '#636366';
              return (
                <div key={spot.id||i} style={{
                  border:`2px solid ${col}22`,
                  background:'#050a05',
                  padding:8,
                  display:'flex', gap:8, alignItems:'center',
                }}>
                  {/* Rank */}
                  <div style={{ ...px, fontSize:'8px', color:col, width:18, textAlign:'center', flexShrink:0, opacity:.6 }}>
                    {String(i+1).padStart(2,'0')}
                  </div>
                  {/* Image */}
                  {spot.image_url && (
                    <img src={spot.image_url} alt="" style={{ width:32, height:32, objectFit:'cover', flexShrink:0, filter:'saturate(.6)', border:`1px solid ${col}44` }}/>
                  )}
                  {/* Info */}
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ ...vt, fontSize:'16px', color:'#fff', overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis' }}>
                      {spot.name}
                    </div>
                    <div style={{ display:'flex', gap:6, ...vt, fontSize:'14px' }}>
                      <span style={{ color:'#636366', textTransform:'uppercase' }}>{CAT_LABEL[spot.category]||spot.category}</span>
                      {spot.rating && <span style={{ color:'#ff9f0a' }}>★{spot.rating}</span>}
                    </div>
                  </div>
                  {/* Level + trend */}
                  <div style={{ textAlign:'right', flexShrink:0 }}>
                    <div style={{ ...px, fontSize:'6px', color:col }}>{LEVEL_LABEL[spot.activity_level]?.split(' ')[0]||spot.activity_level}</div>
                    <div style={{ ...vt, fontSize:'14px', color: spot.trend_momentum>0?'#30d158':'#ff2d55' }}>
                      {spot.trend_momentum>0?'▲':'▼'}{Math.abs(spot.trend_momentum)}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
    </>
  );
}

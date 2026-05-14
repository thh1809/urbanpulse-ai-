import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { PIXEL_CSS } from '../pixel-theme';

const trendData = [
  { month: 'T1', cafe: 120, bar: 40, restaurant: 200 },
  { month: 'T2', cafe: 135, bar: 44, restaurant: 215 },
  { month: 'T3', cafe: 148, bar: 51, restaurant: 230 },
  { month: 'T4', cafe: 165, bar: 58, restaurant: 248 },
  { month: 'T5', cafe: 190, bar: 70, restaurant: 275 },
  { month: 'T6', cafe: 220, bar: 85, restaurant: 310 },
];

const densityData = [
  { district: 'Q.1',  density: 100 },
  { district: 'Q.3',  density: 88  },
  { district: 'Q.2',  density: 72  },
  { district: 'B.Thạnh', density: 65 },
  { district: 'P.Nhuận', density: 60 },
  { district: 'Q.7',  density: 48  },
  { district: 'B.Dương', density: 40 },
];

const px = { fontFamily: '"Press Start 2P", monospace' };
const vt = { fontFamily: '"VT323", monospace' };

export default function Intelligence() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch('/api/v1/stats').then(r => r.json()).then(setStats).catch(() => {});
  }, []);

  const statCards = [
    { label: 'TỔNG ĐỊA ĐIỂM', val: stats ? `${stats.total_places.toLocaleString()}+` : '...', col: '#00ff88',  sub: 'TP.HCM + Bình Dương' },
    { label: 'CAFE & TRÀ SỮA', val: stats ? stats.cafe_count.toLocaleString() : '...', col: '#ff9f0a', sub: 'Quán café các quận' },
    { label: 'NHÀ HÀNG',      val: stats ? stats.restaurant_count.toLocaleString() : '...', col: '#ff2d55', sub: 'Bình dân → Fine dining' },
    { label: 'BAR & CLUB',    val: stats ? stats.bar_count.toLocaleString() : '...',        col: '#bf5af2', sub: 'Cocktail, rooftop, pub' },
  ];

  const tooltipStyle = { background: '#050a05', border: '2px solid #00ff88', borderRadius: 0, fontFamily: '"VT323",monospace', fontSize: 16 };

  return (
    <>
      <style>{PIXEL_CSS}</style>
      <div className="px-crt px-scanlines" style={{ background: '#0a0a0a', color: '#00ff88', minHeight: '100vh', paddingTop: '88px' }}>

        <section style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 24px 48px' }}>

          {/* Header */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ ...px, fontSize: '8px', color: '#636366', marginBottom: 8 }}>
              // PHÂN TÍCH KHU VỰC — DỮ LIỆU THỰC
            </div>
            <h1 style={{ ...px, fontSize: '18px', color: '#00ff88', textShadow: '0 0 12px #00ff88', margin: 0, lineHeight: 1.8 }}>
              ANALYTICS.EXE
            </h1>
            <p style={{ ...vt, fontSize: '20px', color: '#636366', marginTop: 6 }}>
              Bức tranh toàn cảnh F&B tại TP. Hồ Chí Minh và Bình Dương
            </p>
          </div>

          {/* Stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
            {statCards.map((s, i) => (
              <motion.div key={s.label}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="px-hover"
                style={{ border: `4px solid ${s.col}`, background: '#050a05', padding: 16 }}
              >
                <div style={{ ...px, fontSize: '6px', color: s.col, opacity: .6, marginBottom: 8 }}>{s.label}</div>
                <div style={{ ...px, fontSize: '20px', color: s.col, textShadow: `0 0 10px ${s.col}`, marginBottom: 6 }}>{s.val}</div>
                <div style={{ ...vt, fontSize: '16px', color: '#3a3a3a' }}>{s.sub}</div>
              </motion.div>
            ))}
          </div>

          {/* Charts row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>

            {/* Trend area chart */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
              style={{ border: '4px solid #1a1a1a', background: '#050a05', padding: 16 }}>
              <div style={{ ...px, fontSize: '7px', color: '#636366', marginBottom: 4 }}>
                CHART_01.DAT
              </div>
              <div style={{ ...vt, fontSize: '20px', color: '#00ff88', marginBottom: 16 }}>
                TĂNG TRƯỞNG CỬA HÀNG (6 THÁNG)
              </div>
              <div style={{ height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gCafe" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ff9f0a" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#ff9f0a" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="gBar" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#bf5af2" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#bf5af2" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="gRest" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ff2d55" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#ff2d55" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="2 6" stroke="#1a1a1a" vertical={false}/>
                    <XAxis dataKey="month" stroke="#3a3a3a" fontSize={11} tickLine={false} axisLine={false}/>
                    <YAxis stroke="#3a3a3a" fontSize={11} tickLine={false} axisLine={false}/>
                    <Tooltip contentStyle={tooltipStyle}/>
                    <Area type="monotone" dataKey="cafe"       stroke="#ff9f0a" strokeWidth={2} fill="url(#gCafe)"  name="Cafe"/>
                    <Area type="monotone" dataKey="restaurant" stroke="#ff2d55" strokeWidth={2} fill="url(#gRest)"  name="Nhà hàng"/>
                    <Area type="monotone" dataKey="bar"        stroke="#bf5af2" strokeWidth={2} fill="url(#gBar)"   name="Bar"/>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              {/* Legend */}
              <div style={{ display: 'flex', gap: 16, marginTop: 10 }}>
                {[['CAFE','#ff9f0a'],['NHÀ HÀNG','#ff2d55'],['BAR','#bf5af2']].map(([l,c]) => (
                  <span key={l} style={{ ...vt, fontSize:'16px', color:c, display:'flex', alignItems:'center', gap:4 }}>
                    <span style={{ width:10,height:10,background:c,display:'inline-block' }}/>{l}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Density bar chart */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
              style={{ border: '4px solid #1a1a1a', background: '#050a05', padding: 16 }}>
              <div style={{ ...px, fontSize: '7px', color: '#636366', marginBottom: 4 }}>
                CHART_02.DAT
              </div>
              <div style={{ ...vt, fontSize: '20px', color: '#00ff88', marginBottom: 16 }}>
                MẬT ĐỘ THEO TỪNG QUẬN
              </div>
              <div style={{ height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={densityData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="2 6" stroke="#1a1a1a" vertical={false}/>
                    <XAxis dataKey="district" stroke="#3a3a3a" fontSize={11} tickLine={false} axisLine={false}/>
                    <YAxis stroke="#3a3a3a" fontSize={11} tickLine={false} axisLine={false}/>
                    <Tooltip
                      cursor={{ fill: '#00ff8811' }}
                      contentStyle={tooltipStyle}
                    />
                    <Bar dataKey="density" fill="#00ff88" radius={0} name="Mật độ"
                      style={{ filter: 'drop-shadow(0 0 6px #00ff88)' }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>

          {/* Info cards bottom */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
            {[
              { tag:'PHÂN TÍCH', col:'#00ff88', title:'KHU VỰC HOT NHẤT', body:'Quận 1 và Thảo Điền (Thủ Đức) dẫn đầu mật độ F&B với hàng trăm địa điểm trong bán kính 1km. Bình Dương đang nổi lên mạnh.' },
              { tag:'CẢNH BÁO', col:'#ff9f0a', title:'ĐỘ BÃO HÒA CAFE', body:'Quận 1 & 3 đạt ngưỡng bão hòa cafe cao. Cơ hội mở rộng tốt hơn tại Bình Thạnh, Phú Nhuận và Bình Dương.' },
              { tag:'XU HƯỚNG', col:'#bf5af2', title:'BAR & NIGHTLIFE', body:'Bar rooftop và cocktail bar ẩn (hidden bar) đang tăng mạnh. Khu vực Bùi Viện, Cách Mạng Tháng 8 và Thảo Điền dẫn đầu.' },
            ].map(c => (
              <div key={c.tag} style={{ border:`3px solid ${c.col}`, background:'#050a05', padding:14 }}
                className="px-hover">
                <div style={{ ...px, fontSize:'6px', padding:'2px 8px', background:c.col, color: c.col==='#ff9f0a'||c.col==='#00ff88'?'#000':'#fff', display:'inline-block', marginBottom:10 }}>
                  {c.tag}
                </div>
                <div style={{ ...px, fontSize:'8px', color:c.col, marginBottom:8, lineHeight:1.8 }}>{c.title}</div>
                <p style={{ ...vt, fontSize:'18px', color:'#636366', margin:0, lineHeight:1.5 }}>{c.body}</p>
              </div>
            ))}
          </div>

        </section>
      </div>
    </>
  );
}

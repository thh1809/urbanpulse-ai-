import React, { useState, useMemo, useEffect } from 'react';
import Map from 'react-map-gl/maplibre';
import DeckGL from '@deck.gl/react';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';
import { ScatterplotLayer } from '@deck.gl/layers';
import 'maplibre-gl/dist/maplibre-gl.css';
import Sidebar from '../components/Sidebar';
import TimelineSlider from '../components/TimelineSlider';
import { Link } from 'react-router-dom';

// Center of Binh Duong (Thu Dau Mot)
const INITIAL_VIEW_STATE = {
  longitude: 106.67,
  latitude: 10.97,
  zoom: 12,
  pitch: 45,
  bearing: 0
};

export default function Dashboard() {
  const [viewState, setViewState] = useState(INITIAL_VIEW_STATE);
  const [data, setData] = useState([]);
  const [activePeriod, setActivePeriod] = useState('evening');

  useEffect(() => {
    fetch(`/api/v1/hotspots?period=${activePeriod}`)
      .then(res => res.json())
      .then(json => setData(json))
      .catch(err => console.error(err));
  }, [activePeriod]);

  const [hoverInfo, setHoverInfo] = useState(null);

  const layers = useMemo(() => [
    new HeatmapLayer({
      id: 'heatmap-layer',
      data: data,
      getPosition: d => d.position,
      getWeight: d => d.activity_score,
      radiusPixels: 40,
      intensity: 1.5,
      threshold: 0.05,
      colorRange: [
        [15, 23, 42],      // slate-900 (transparent-ish)
        [14, 165, 233],    // sky-500 (cyan glow)
        [139, 92, 246],    // violet-500
        [249, 115, 22],    // orange-500
        [244, 63, 94]      // rose-500 (hot core)
      ]
    }),
    new ScatterplotLayer({
      id: 'scatterplot-layer',
      data: data,
      getPosition: d => d.position,
      getFillColor: d => {
        if (d.activity_level === 'PACKED') return [244, 63, 94, 200]; // red
        if (d.activity_level === 'BUSY') return [249, 115, 22, 200];  // orange
        if (d.activity_level === 'MEDIUM') return [234, 179, 8, 200]; // yellow
        return [34, 197, 94, 150]; // green
      },
      getRadius: d => d.activity_score,
      radiusScale: 0.5,
      radiusMinPixels: 2,
      radiusMaxPixels: 15,
      pickable: true,
      autoHighlight: true,
      highlightColor: [255, 255, 255, 255],
      onHover: info => setHoverInfo(info)
    })
  ], [data]);

  return (
    <div className="relative w-screen h-screen overflow-hidden" style={{ background: '#0a0a0a' }}>

      {/* ── Pixel top bar (replaces Navbar on this page) ── */}
      <div style={{
        position:'absolute', top:0, left:0, right:0, zIndex:30,
        background:'#0a0a0a', borderBottom:'3px solid #00ff88',
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'8px 16px', fontFamily:'"Press Start 2P",monospace',
      }}>
        <Link to="/" style={{ color:'#00ff88', fontSize:'9px', textDecoration:'none' }}>
          ← HOME
        </Link>
        <div style={{ fontSize:'9px', color:'#00ff88' }}>
          URBAN<span style={{color:'#ff9f0a'}}>PULSE</span>
          <span style={{color:'#636366', marginLeft:16, fontFamily:'"VT323",monospace', fontSize:'16px'}}>
            MAP_VIEW.EXE — {data.length.toLocaleString()} ĐỊA ĐIỂM
          </span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8, fontFamily:'"VT323",monospace', fontSize:'16px' }}>
          <span style={{ width:8, height:8, background:'#30d158', display:'inline-block', animation:'px-pulse 1.5s infinite' }}/>
          <span style={{ color:'#30d158' }}>LIVE</span>
        </div>
      </div>

      <Sidebar hotspotData={data} />
      <TimelineSlider activePeriod={activePeriod} setActivePeriod={setActivePeriod} />

      <DeckGL
        initialViewState={viewState}
        controller={true}
        layers={layers}
        onViewStateChange={({viewState}) => setViewState(viewState)}
      >
        <Map
          mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
          reuseMaps
          preventStyleDiffing={true}
        />
        
        {hoverInfo && hoverInfo.object && (
          <div
            style={{
              position:'absolute', zIndex:50, pointerEvents:'none',
              left: hoverInfo.x + 15,
              top: hoverInfo.y + 15,
              width: '240px',
              background: '#050a05',
              border: '3px solid #00ff88',
              boxShadow: '4px 4px 0 #000',
              fontFamily: '"VT323",monospace',
            }}
          >
            {/* Pixel title bar */}
            <div style={{ background:'#00ff88', color:'#000', fontFamily:'"Press Start 2P",monospace', fontSize:'7px', padding:'4px 8px' }}>
              INFO.DAT
            </div>
            {hoverInfo.object.image_url && (
              <div style={{ height:100, overflow:'hidden', position:'relative' }}>
                <img src={hoverInfo.object.image_url} alt={hoverInfo.object.name}
                  style={{ width:'100%', height:'100%', objectFit:'cover', filter:'saturate(.7) contrast(1.1)', imageRendering:'pixelated' }}/>
                {/* Scanlines */}
                <div style={{ position:'absolute', inset:0, background:'repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,0,0,.3) 3px,rgba(0,0,0,.3) 4px)' }}/>
              </div>
            )}
            <div style={{ padding:'10px' }}>
              <div style={{ fontFamily:'"Press Start 2P",monospace', fontSize:'8px', color:'#fff', marginBottom:6, lineHeight:1.5,
                overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                {hoverInfo.object.name}
              </div>
              <div style={{ fontSize:'16px', color:'#636366', marginBottom:6, display:'flex', gap:12 }}>
                <span style={{ textTransform:'uppercase' }}>{hoverInfo.object.category}</span>
                {hoverInfo.object.rating && <span style={{ color:'#ff9f0a' }}>★ {hoverInfo.object.rating}</span>}
              </div>
              {/* Activity bar */}
              <div style={{ height:8, background:'#0a0a0a', marginBottom:4 }}>
                <div style={{
                  height:'100%',
                  width:`${hoverInfo.object.activity_score}%`,
                  background: hoverInfo.object.activity_level==='PACKED' ? '#ff2d55' :
                              hoverInfo.object.activity_level==='BUSY'   ? '#ff9f0a' :
                              hoverInfo.object.activity_level==='MEDIUM' ? '#30d158' : '#636366',
                  transition: 'width .3s steps(10)',
                }}/>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'14px' }}>
                <span style={{ color: hoverInfo.object.activity_level==='PACKED'?'#ff2d55':hoverInfo.object.activity_level==='BUSY'?'#ff9f0a':'#30d158' }}>
                  {hoverInfo.object.activity_level}
                </span>
                <span style={{ color: hoverInfo.object.trend_momentum > 0 ? '#30d158' : '#ff2d55' }}>
                  {hoverInfo.object.trend_momentum > 0 ? '▲' : '▼'} {Math.abs(hoverInfo.object.trend_momentum)}%
                </span>
              </div>
            </div>
          </div>
        )}
      </DeckGL>
    </div>
  );
}

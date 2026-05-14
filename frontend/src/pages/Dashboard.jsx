import React, { useState, useEffect, useMemo } from 'react';
import Map from 'react-map-gl/maplibre';
import DeckGL from '@deck.gl/react';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';
import { ScatterplotLayer } from '@deck.gl/layers';
import 'maplibre-gl/dist/maplibre-gl.css';
import Sidebar from '../components/Sidebar';
import TimelineSlider from '../components/TimelineSlider';
import LoadingScreen from '../components/LoadingScreen';
import { Link } from 'react-router-dom';

const INITIAL_VIEW_STATE = {
  longitude: 106.67,
  latitude: 10.97,
  zoom: 12,
  pitch: 45,
  bearing: 0
};

const CATEGORY_COLORS = {
  cafe:       [255, 159, 10,  220],
  restaurant: [255, 45,  85,  220],
  bar:        [191, 90,  242, 220],
  unknown:    [100, 100, 100, 180],
};

export default function Dashboard() {
  const [viewState,    setViewState]    = useState(INITIAL_VIEW_STATE);
  const [data,         setData]         = useState([]);
  const [activePeriod, setActivePeriod] = useState('evening');
  const [loading,      setLoading]      = useState(true);
  const [hoverInfo,    setHoverInfo]    = useState(null);
  const [activeFilter, setActiveFilter] = useState('all'); // all | cafe | restaurant | bar
  const [clickedInfo,  setClickedInfo]  = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/v1/hotspots?period=${activePeriod}`)
      .then(res => res.json())
      .then(json => { setData(json); setLoading(false); })
      .catch(err => { console.error(err); setLoading(false); });
  }, [activePeriod]);

  const filteredData = useMemo(() =>
    activeFilter === 'all' ? data : data.filter(d => d.category === activeFilter),
    [data, activeFilter]
  );

  const layers = useMemo(() => [
    new HeatmapLayer({
      id: 'heatmap-layer',
      data: filteredData,
      getPosition: d => d.position,
      getWeight: d => d.activity_score,
      radiusPixels: 50,
      intensity: 2,
      threshold: 0.03,
      colorRange: [
        [15,  23,  42,  0],
        [14,  165, 233, 180],
        [139, 92,  246, 200],
        [249, 115, 22,  220],
        [244, 63,  94,  255],
      ],
    }),
    new ScatterplotLayer({
      id: 'scatterplot-layer',
      data: filteredData,
      getPosition: d => d.position,
      getFillColor: d => CATEGORY_COLORS[d.category] || CATEGORY_COLORS.unknown,
      getRadius: d => d.activity_score * 0.6,
      radiusScale: 0.8,
      radiusMinPixels: 3,
      radiusMaxPixels: 18,
      pickable: true,
      autoHighlight: true,
      highlightColor: [255, 255, 255, 255],
      onHover: info => setHoverInfo(info),
      onClick:  info => setClickedInfo(info?.object ? info : null),
    }),
  ], [filteredData]);

  const FILTERS = [
    { id: 'all',        label: 'TẤT CẢ', col: '#00ff88' },
    { id: 'cafe',       label: 'CAFE',   col: '#ff9f0a' },
    { id: 'restaurant', label: 'NHÀ HÀNG', col: '#ff2d55' },
    { id: 'bar',        label: 'BAR',    col: '#bf5af2' },
  ];

  return (
    <>
      {loading && <LoadingScreen message="Đang tải dữ liệu heatmap..." />}
      <div className="relative w-screen h-screen overflow-hidden" style={{ background: '#0a0a0a' }}>

        {/* ── Pixel top bar ── */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, zIndex: 30,
          background: '#0a0a0a', borderBottom: '3px solid #00ff88',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '8px 16px', fontFamily: '"Press Start 2P",monospace',
          gap: 12,
        }}>
          <Link to="/" style={{ color: '#00ff88', fontSize: '9px', textDecoration: 'none', flexShrink: 0 }}>
            ← HOME
          </Link>

          {/* Category filters */}
          <div style={{ display: 'flex', gap: 6 }}>
            {FILTERS.map(f => (
              <button
                key={f.id}
                onClick={() => setActiveFilter(f.id)}
                style={{
                  fontFamily: '"Press Start 2P",monospace',
                  fontSize: '6px',
                  padding: '4px 8px',
                  border: `2px solid ${f.col}`,
                  background: activeFilter === f.id ? f.col : 'transparent',
                  color: activeFilter === f.id ? '#000' : f.col,
                  cursor: 'pointer',
                  transition: 'all 0.1s',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontFamily: '"VT323",monospace', fontSize: '16px', color: '#636366' }}>
              {filteredData.length.toLocaleString()} ĐỊA ĐIỂM
            </span>
            <span style={{ width: 8, height: 8, background: '#30d158', display: 'inline-block', animation: 'px-pulse 1.5s infinite' }} />
            <span style={{ fontSize: '9px', color: '#30d158' }}>LIVE</span>
          </div>
        </div>

        <Sidebar hotspotData={filteredData} activeFilter={activeFilter} />
        <TimelineSlider activePeriod={activePeriod} setActivePeriod={setActivePeriod} />

        <DeckGL
          initialViewState={viewState}
          controller={true}
          layers={layers}
          onViewStateChange={({ viewState }) => setViewState(viewState)}
          onClick={(info) => { if (!info.object) setClickedInfo(null); }}
        >
          <Map
            mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
            reuseMaps
            preventStyleDiffing={true}
          />

          {/* Hover tooltip */}
          {hoverInfo?.object && !clickedInfo && (
            <InfoCard info={hoverInfo} />
          )}

          {/* Clicked popup (pinned) */}
          {clickedInfo?.object && (
            <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 50 }}>
              <button
                onClick={() => setClickedInfo(null)}
                style={{
                  position: 'absolute', top: 4, right: 4, zIndex: 60,
                  background: '#ff2d55', border: 'none', color: '#fff',
                  fontFamily: '"Press Start 2P",monospace', fontSize: 8,
                  padding: '2px 6px', cursor: 'pointer',
                }}
              >✕</button>
              <InfoCard info={clickedInfo} pinned />
            </div>
          )}
        </DeckGL>
      </div>
    </>
  );
}

function InfoCard({ info, pinned = false }) {
  const obj = info.object;
  const col = obj.activity_level === 'PACKED' ? '#ff2d55'
            : obj.activity_level === 'BUSY'   ? '#ff9f0a'
            : obj.activity_level === 'MEDIUM' ? '#30d158' : '#636366';

  const style = pinned
    ? { position: 'relative', width: '280px' }
    : {
        position: 'absolute', zIndex: 50, pointerEvents: 'none',
        left: info.x + 15, top: info.y + 15, width: '260px',
      };

  return (
    <div style={{
      ...style,
      background: '#050a05',
      border: `3px solid ${col}`,
      boxShadow: `4px 4px 0 #000, 0 0 20px ${col}44`,
      fontFamily: '"VT323",monospace',
    }}>
      {/* Title bar */}
      <div style={{ background: col, color: col === '#ff9f0a' || col === '#30d158' ? '#000' : '#fff', fontFamily: '"Press Start 2P",monospace', fontSize: '7px', padding: '4px 8px' }}>
        {obj.category?.toUpperCase() || 'INFO'}.DAT
      </div>

      {/* Image */}
      {obj.image_url && (
        <div style={{ height: 100, overflow: 'hidden', position: 'relative' }}>
          <img src={obj.image_url} alt={obj.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(.7) contrast(1.1)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,0,0,.3) 3px,rgba(0,0,0,.3) 4px)' }} />
        </div>
      )}

      {/* Content */}
      <div style={{ padding: '10px' }}>
        <div style={{ fontFamily: '"Press Start 2P",monospace', fontSize: '8px', color: '#fff', marginBottom: 6, lineHeight: 1.6 }}>
          {obj.name}
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
          <span style={{ color: col, fontSize: 16 }}>■ {obj.activity_level}</span>
          {obj.rating && <span style={{ color: '#ff9f0a', fontSize: 16 }}>★ {obj.rating}</span>}
        </div>

        {/* Activity bar */}
        <div style={{ height: 8, background: '#0a0a0a', marginBottom: 4 }}>
          <div style={{
            height: '100%', width: `${obj.activity_score}%`,
            background: col, boxShadow: `0 0 8px ${col}`,
            transition: 'width .3s steps(10)',
          }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
          <span style={{ color: '#636366' }}>SCORE {obj.activity_score}/100</span>
          <span style={{ color: obj.trend_momentum > 0 ? '#30d158' : '#ff2d55' }}>
            {obj.trend_momentum > 0 ? '▲' : '▼'} {Math.abs(obj.trend_momentum)}%
          </span>
        </div>
      </div>
    </div>
  );
}

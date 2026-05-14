/**
 * Global Pixel Theme Styles
 * Import this in main.jsx or index.css
 */
export const PIXEL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323:wght@400&display=swap');

  :root {
    --px-green:   #00ff88;
    --px-red:     #ff2d55;
    --px-orange:  #ff9f0a;
    --px-purple:  #bf5af2;
    --px-blue:    #0a84ff;
    --px-yellow:  #ffd60a;
    --px-bg:      #0a0a0a;
    --px-bg2:     #050a05;
    --px-border:  #1a1a1a;
    --px-muted:   #3a3a3a;
    --px-text:    #00ff88;
  }

  * { image-rendering: pixelated; box-sizing: border-box; }

  body {
    background: var(--px-bg);
    color: var(--px-green);
    font-family: 'VT323', monospace;
  }

  .px-font   { font-family: 'Press Start 2P', monospace; }
  .vt-font   { font-family: 'VT323', monospace; }

  /* Pixel border - sharp, no radius */
  .px-box {
    border: 4px solid var(--px-green);
    background: var(--px-bg2);
  }
  .px-box-red    { border-color: var(--px-red); }
  .px-box-orange { border-color: var(--px-orange); }
  .px-box-purple { border-color: var(--px-purple); }
  .px-box-blue   { border-color: var(--px-blue); }
  .px-box-muted  { border-color: var(--px-muted); }

  /* Button */
  .px-btn {
    font-family: 'Press Start 2P', monospace;
    font-size: 10px;
    padding: 10px 20px;
    cursor: pointer;
    border: none;
    box-shadow: 4px 4px 0 #000;
    transition: box-shadow .05s, transform .05s;
    display: inline-block;
    text-decoration: none;
  }
  .px-btn:active { box-shadow: 0 0 0 #000; transform: translate(4px,4px); }
  .px-btn-green  { background: var(--px-green);  color: #000; }
  .px-btn-red    { background: var(--px-red);    color: #fff; }
  .px-btn-orange { background: var(--px-orange); color: #000; }
  .px-btn-ghost  { background: transparent; color: var(--px-green); box-shadow: 4px 4px 0 #000; border: 4px solid var(--px-green); }

  /* Scanlines overlay */
  .px-scanlines::after {
    content: '';
    position: fixed;
    inset: 0;
    background: repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.06) 2px,rgba(0,0,0,0.06) 4px);
    pointer-events: none;
    z-index: 9998;
  }

  /* CRT flicker */
  @keyframes crt-flicker {
    0%,91%,95%,100% { opacity:1 }
    92%,94%         { opacity:.88 }
    93%             { opacity:.95 }
  }
  .px-crt { animation: crt-flicker 10s infinite; }

  /* Blink cursor */
  @keyframes px-blink { 0%,100%{opacity:1} 50%{opacity:0} }
  .px-blink { animation: px-blink 1s step-end infinite; }

  /* Marquee */
  @keyframes px-marquee { from{transform:translateX(100%)} to{transform:translateX(-100%)} }
  .px-marquee { animation: px-marquee 20s linear infinite; white-space: nowrap; }

  /* Pixel glow */
  .px-glow-green  { text-shadow: 0 0 8px var(--px-green),  0 0 20px var(--px-green); }
  .px-glow-red    { text-shadow: 0 0 8px var(--px-red),    0 0 20px var(--px-red); }
  .px-glow-orange { text-shadow: 0 0 8px var(--px-orange), 0 0 20px var(--px-orange); }

  /* Pixel pulse */
  @keyframes px-pulse {
    0%,100% { box-shadow: 0 0 0 0 rgba(0,255,136,.7); }
    50%     { box-shadow: 0 0 0 8px rgba(0,255,136,0); }
  }
  .px-pulse { animation: px-pulse 1.5s ease-out infinite; }

  /* Progress bar - pixelated steps */
  .px-bar { transition: width .4s steps(20); }

  /* Pixel separator */
  .px-sep { border: none; border-top: 4px solid var(--px-border); }

  /* Hover lift */
  .px-hover:hover { transform: translate(-2px,-2px); box-shadow: 4px 4px 0 var(--px-green); transition: .1s; }
`;

# 🏙️ UrbanPulse AI — F&B Geospatial Intelligence Platform

> **Live Demo:** [https://urbanpulse-ai-six.vercel.app](https://urbanpulse-ai-six.vercel.app)  
> **Backend API:** [https://urbanpulse-backend-oa2t.onrender.com/api/v1/stats](https://urbanpulse-backend-oa2t.onrender.com/api/v1/stats)

A full-stack geospatial intelligence dashboard that maps and analyzes **700+ F&B venues** (cafes, restaurants, bars) across Bình Dương province, Vietnam. Built as a production-grade system demonstrating end-to-end skills from data scraping to cloud deployment.

---

## 🖼️ Screenshots

| Landing Page | Dashboard Heatmap | Hotspots |
|---|---|---|
| Terminal-style hero with live stats | deck.gl HeatmapLayer + ScatterplotLayer | Ranked activity leaderboard |

---

## ✨ Key Features

- **🗺️ Real-time Heatmap** — deck.gl WebGL-powered HeatmapLayer visualizing venue activity density, switchable by time-of-day (Morning / Noon / Evening / Night)
- **🔍 Live Search + Filter** — Search by venue name; filter map by category (Cafe / Restaurant / Bar) with instant re-render
- **📌 Click-to-pin Popups** — Click any dot on the map to pin its info card; hover for quick preview
- **📊 Analytics Dashboard** — Recharts area chart showing hourly activity trends, category breakdown, average activity score
- **🚀 Cold-start UX** — Boot-sequence loading screen that keeps users engaged during free-tier server wake-up
- **🔒 Production Hardened** — Rate limiting (SlowAPI), GZIP compression, HSTS / X-Frame-Options / CSP security headers, CORS enforcement
- **📱 Collapsible Sidebar** — Panel hides/shows to maximize map real-estate on any screen size

---

## 🏗️ Architecture

```
┌─────────────────┐    HTTPS/Proxy    ┌──────────────────────┐
│   Vercel CDN    │ ─────────────────► │  Render (FastAPI)    │
│  React + Vite   │   /api/v1/*        │  Python 3.11         │
│  deck.gl maps   │                   │  SQLAlchemy + Alembic │
│  Recharts       │                   │  SlowAPI rate limit  │
└─────────────────┘                   └──────────┬───────────┘
                                                 │ psycopg2
                                      ┌──────────▼───────────┐
                                      │  Supabase (PostgreSQL)│
                                      │  700+ F&B venues      │
                                      │  Bình Dương, Vietnam  │
                                      └──────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite 6, deck.gl (HeatmapLayer, ScatterplotLayer), MapLibre GL, Recharts, Framer Motion |
| **Backend** | FastAPI, SQLAlchemy 2.0, Alembic, SlowAPI, GZipMiddleware |
| **Database** | PostgreSQL on Supabase (cloud) / PostGIS local dev |
| **Deployment** | Vercel (Frontend) + Render (Backend) — 100% free-tier |
| **Data Pipeline** | Custom Google Maps scraper (Playwright), persisted to Supabase |

---

## 🚀 Local Development

### Prerequisites
- Node.js 18+, Python 3.11+, Docker (optional)

### 1. Clone & Setup Backend
```bash
git clone https://github.com/thh1809/urbanpulse-ai-.git
cd urbanpulse-ai-/backend

# Create virtual env
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env: set DATABASE_URL to your Supabase/local PostgreSQL URI

# Run migrations
alembic upgrade head

# Start server
uvicorn app.main:app --reload --port 8000
```

### 2. Setup Frontend
```bash
cd frontend
npm install
npm run dev   # → http://localhost:5173
```

### 3. Docker (Full Stack)
```bash
# From root directory
docker compose up -d --build
# → Frontend: http://localhost  |  Backend: http://localhost:8000
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/hotspots` | All venues with activity scores. `?period=morning\|noon\|evening\|night` |
| `GET` | `/api/v1/stats` | Aggregate stats + top 5 hotspots |
| `GET` | `/health` | Health check |

**Example response:**
```json
{
  "id": "gmaps_10.97536_106.66567",
  "name": "MIX COFFEE",
  "category": "cafe",
  "position": [106.665, 10.975],
  "activity_score": 67.4,
  "activity_level": "BUSY",
  "trend_momentum": 12.3,
  "rating": 4.4
}
```

---

## 🔒 Security Features

- **Rate Limiting**: Global 200 req/min, `/hotspots` 30 req/min (SlowAPI + Redis-compatible)
- **Security Headers**: HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy
- **CORS**: Restricted to production origin in `ENVIRONMENT=production` mode
- **API Docs**: Swagger UI disabled in production

---

## 📁 Project Structure

```
fb_location_intelligence/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── hotspots.py       # Business logic + scoring engine
│   │   ├── db/
│   │   │   ├── models.py         # SQLAlchemy models
│   │   │   └── session.py
│   │   ├── core/
│   │   │   └── config.py
│   │   └── main.py               # FastAPI app + middleware
│   ├── alembic/                  # Database migrations
│   ├── scraper/                  # Google Maps data pipeline
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx       # Stats panel + search
│   │   │   ├── LoadingScreen.jsx # Boot-sequence UX
│   │   │   └── TimelineSlider.jsx
│   │   └── pages/
│   │       ├── Landing.jsx
│   │       ├── Dashboard.jsx     # Main map view
│   │       ├── Hotspots.jsx
│   │       └── Intelligence.jsx
│   ├── vite.config.js
│   └── vercel.json               # API proxy config
├── docker-compose.yml
└── render.yaml                   # Render Blueprint
```

---

## 🎨 Design Philosophy

The **Retro/CRT/8-bit** aesthetic is an intentional brand choice:
- `Press Start 2P` for headers, `VT323` for data display
- Scanline overlays simulate vintage terminal screens
- Pixel-perfect borders, step-animation progress bars
- Green-on-black color scheme evoking hacker culture / data terminals

---

## 📝 License

MIT — feel free to fork and build on top of this!

---

*Built with ❤️ to demonstrate full-stack geospatial engineering skills.*

# F&B Location Intelligence Platform

An MVP platform that estimates crowd activity, commercial density, and hotspot trends for cafes, restaurants, nightlife, and entertainment areas in Ho Chi Minh City.

## Architecture
- **Frontend**: React + Vite + TailwindCSS + MapLibre GL JS + Deck.gl
- **Backend**: FastAPI + SQLAlchemy + GeoAlchemy2
- **Database**: PostgreSQL + PostGIS (H3 Hexagon system)
- **Data Pipeline**: Python scripts (OSMnx/Overpass API, Web Scraping)

## Local Development

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
1. Set up a local PostgreSQL instance with PostGIS installed.
2. Set `DATABASE_URL` in `.env`.
3. Install dependencies:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```
4. Run FastAPI:
```bash
uvicorn app.main:app --reload
```

## Licensing
This project is for educational and MVP validation purposes.

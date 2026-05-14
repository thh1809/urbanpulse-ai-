from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import os
import time
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("urbanpulse")

# ── Environment ──────────────────────────────────────────────────────────────
ENVIRONMENT  = os.getenv("ENVIRONMENT", "development")
FRONTEND_URL = os.getenv("FRONTEND_URL", "*")          # e.g. https://urbanpulse.ai

# ── Rate limiter (in-memory, no Redis needed) ────────────────────────────────
limiter = Limiter(key_func=get_remote_address, default_limits=["200/minute"])

# ── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="UrbanPulse AI — F&B Intelligence API",
    description="Real-time geospatial intelligence for F&B locations in Vietnam.",
    version="2.0.0",
    # Hide docs in production
    docs_url="/docs" if ENVIRONMENT != "production" else None,
    redoc_url="/redoc" if ENVIRONMENT != "production" else None,
    openapi_url="/openapi.json" if ENVIRONMENT != "production" else None,
)

# ── Rate limit error handler ──────────────────────────────────────────────────
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ── Middlewares ───────────────────────────────────────────────────────────────

# 1. GZIP compression (saves ~70% bandwidth for JSON responses)
app.add_middleware(GZipMiddleware, minimum_size=500)

# 2. CORS — strict in production, open in dev
_origins = ["*"] if ENVIRONMENT != "production" else [
    FRONTEND_URL,
    "https://urbanpulse.ai",
    "https://www.urbanpulse.ai",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=False,        # no cookies needed
    allow_methods=["GET"],          # read-only public API
    allow_headers=["Content-Type", "Accept"],
)

# 3. Security headers middleware
@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"]    = "nosniff"
    response.headers["X-Frame-Options"]           = "DENY"
    response.headers["X-XSS-Protection"]          = "1; mode=block"
    response.headers["Referrer-Policy"]           = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"]        = "geolocation=(), microphone=()"
    if ENVIRONMENT == "production":
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response

# 4. Request logging + timing middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    duration = (time.perf_counter() - start) * 1000
    logger.info(f"{request.method} {request.url.path} → {response.status_code} ({duration:.1f}ms)")
    response.headers["X-Response-Time"] = f"{duration:.1f}ms"
    return response

# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/", include_in_schema=False)
def read_root():
    return {"service": "UrbanPulse AI API", "version": "2.0.0", "status": "ok"}

@app.get("/api/v1/health", tags=["system"])
def health_check():
    return {"status": "ok", "environment": ENVIRONMENT}

# Include routers
from app.api import hotspots
app.include_router(hotspots.router, prefix="/api/v1", tags=["hotspots"])

# ── Locations endpoint (optimised with limit cap) ─────────────────────────────
from app.db.session import SessionLocal
from app.db.models import Business

@app.get("/api/v1/locations", tags=["locations"])
@limiter.limit("30/minute")
def get_locations(request: Request, limit: int = 3000):
    # Cap to prevent abuse
    limit = min(limit, 5000)
    db = SessionLocal()
    try:
        businesses = db.query(
            Business.lng, Business.lat, Business.category
        ).filter(
            Business.lat.isnot(None),
            Business.lng.isnot(None),
        ).limit(limit).all()
        return [
            {"position": [b.lng, b.lat], "weight": 1.0, "category": b.category.value if b.category else "unknown"}
            for b in businesses
        ]
    finally:
        db.close()

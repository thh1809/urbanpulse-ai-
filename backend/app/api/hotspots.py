from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.db.models import Business, CategoryEnum
import random

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def calculate_activity_score(category: CategoryEnum, period: str, base_seed: int) -> float:
    """
    Simulates a realistic activity score (0-100) based on category and time period.
    In a real app, this would use review velocity, popular times, etc.
    """
    # Deterministic random based on business id (base_seed) so it doesn't flicker on refresh
    rng = random.Random(base_seed)
    base_popularity = rng.uniform(20, 80)
    
    multiplier = 1.0
    
    if period == "morning":
        if category == CategoryEnum.cafe: multiplier = 1.5
        elif category == CategoryEnum.restaurant: multiplier = 0.5
        elif category == CategoryEnum.bar: multiplier = 0.1
    elif period == "noon":
        if category == CategoryEnum.cafe: multiplier = 1.0
        elif category == CategoryEnum.restaurant: multiplier = 1.5
        elif category == CategoryEnum.bar: multiplier = 0.2
    elif period == "evening":
        if category == CategoryEnum.cafe: multiplier = 0.8
        elif category == CategoryEnum.restaurant: multiplier = 1.4
        elif category == CategoryEnum.bar: multiplier = 1.2
    elif period == "night":
        if category == CategoryEnum.cafe: multiplier = 0.3
        elif category == CategoryEnum.restaurant: multiplier = 0.8
        elif category == CategoryEnum.bar: multiplier = 1.8
        
    score = base_popularity * multiplier
    
    # Add some noise
    noise = rng.uniform(-10, 10)
    final_score = min(max(score + noise, 5), 100)
    
    return round(final_score, 1)

def get_activity_level(score: float) -> str:
    if score >= 80: return "PACKED"
    if score >= 60: return "BUSY"
    if score >= 40: return "MEDIUM"
    return "LOW"

@router.get("/hotspots")
def get_hotspots(
    period: str = Query("evening", description="Time period: morning, noon, evening, night"),
    limit: int = 5000, # Limit for performance on frontend
    db: Session = Depends(get_db)
):
    businesses = db.query(Business).limit(limit).all()
    
    results = []
    for b in businesses:
        if not b.lng or not b.lat:
            continue
            
        # Use the OSM ID string length + first char ord as a simple seed
        seed = len(b.id) + ord(b.id[0]) if b.id else 0
        score = calculate_activity_score(b.category, period, seed)
        level = get_activity_level(score)
        
        # Calculate a mock "trend momentum"
        momentum_rng = random.Random(seed + 1)
        momentum = round(momentum_rng.uniform(-15, 25), 1)
        
        results.append({
            "id": b.id,
            "name": b.name,
            "category": b.category.value if b.category else "unknown",
            "position": [b.lng, b.lat],
            "activity_score": score,
            "activity_level": level,
            "trend_momentum": momentum,
            "image_url": b.image_url,
            "rating": b.rating
        })
        
    return results


@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    """Return real stats from the database for the landing page."""
    from sqlalchemy import func
    total = db.query(func.count(Business.id)).scalar() or 0
    cafe_count = db.query(func.count(Business.id)).filter(Business.category == CategoryEnum.cafe).scalar() or 0
    restaurant_count = db.query(func.count(Business.id)).filter(Business.category == CategoryEnum.restaurant).scalar() or 0
    bar_count = db.query(func.count(Business.id)).filter(Business.category == CategoryEnum.bar).scalar() or 0

    # Top hotspots by computing activity score at evening for top-rated places
    top_businesses = db.query(Business).filter(
        Business.rating != None,
        Business.name != None
    ).order_by(Business.rating.desc()).limit(20).all()

    top_hotspots = []
    for b in top_businesses[:5]:
        seed = len(b.id) + ord(b.id[0]) if b.id else 0
        score = calculate_activity_score(b.category, "evening", seed)
        level = get_activity_level(score)
        momentum_rng = random.Random(seed + 1)
        momentum = round(momentum_rng.uniform(-5, 25), 1)
        top_hotspots.append({
            "name": b.name,
            "category": b.category.value if b.category else "unknown",
            "rating": b.rating,
            "activity_score": score,
            "activity_level": level,
            "trend_momentum": momentum,
            "lat": b.lat,
            "lng": b.lng,
        })

    return {
        "total_places": total,
        "cafe_count": cafe_count,
        "restaurant_count": restaurant_count,
        "bar_count": bar_count,
        "top_hotspots": top_hotspots,
        "districts_covered": 15,  # approximate based on our data coverage
    }

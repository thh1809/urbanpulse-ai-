import os
import sys
import httpx
import asyncio
from datetime import datetime

# Add the backend directory to sys.path so we can import the models and DB session
backend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../backend'))
sys.path.insert(0, backend_path)

from app.db.session import SessionLocal
from app.db.models import Business, CategoryEnum

OVERPASS_URL = "http://overpass-api.de/api/interpreter"

# Overpass QL Query to fetch cafes, restaurants, and bars in Ho Chi Minh City
# We limit to nodes for simplicity in the MVP. We could also pull ways (polygons) and get their centers.
OVERPASS_QUERY = """
[out:json][timeout:25];
area["name:en"="Ho Chi Minh City"]->.searchArea;
(
  node["amenity"~"cafe|restaurant|bar"](area.searchArea);
  way["amenity"~"cafe|restaurant|bar"](area.searchArea);
);
out center;
"""

async def fetch_osm_data():
    print("Fetching data from OpenStreetMap Overpass API...")
    headers = {"User-Agent": "FBLocationIntelligence/1.0 (Student Project)"}
    async with httpx.AsyncClient(timeout=60.0) as client:
        response = await client.post(OVERPASS_URL, content=OVERPASS_QUERY, headers=headers)
        response.raise_for_status()
        return response.json()

def map_osm_to_category(amenity_type):
    if amenity_type == 'cafe':
        return CategoryEnum.cafe
    elif amenity_type == 'restaurant':
        return CategoryEnum.restaurant
    elif amenity_type == 'bar':
        return CategoryEnum.bar
    return None

def process_and_insert(data):
    db = SessionLocal()
    elements = data.get('elements', [])
    print(f"Found {len(elements)} F&B elements. Inserting into database...")
    
    businesses_to_insert = []
    
    for el in elements:
        osm_id = str(el['id'])
        tags = el.get('tags', {})
        amenity = tags.get('amenity')
        name = tags.get('name', 'Unknown')
        
        # 'center' is available for 'way' elements, otherwise use lat/lon directly
        lat = el.get('lat') or el.get('center', {}).get('lat')
        lng = el.get('lon') or el.get('center', {}).get('lon')
        
        category = map_osm_to_category(amenity)
        
        if not lat or not lng or not category:
            continue
            
        # Create WKT point for PostGIS
        point_wkt = f"SRID=4326;POINT({lng} {lat})"
        
        business = Business(
            id=osm_id,
            name=name,
            category=category,
            sub_category=tags.get('cuisine', None),
            lat=lat,
            lng=lng,
            geom=point_wkt,
            created_at=datetime.utcnow()
        )
        businesses_to_insert.append(business)
    
    # Bulk insert
    try:
        # Use merge to handle duplicates (upsert behavior based on PK)
        for b in businesses_to_insert:
            db.merge(b)
        db.commit()
        print(f"Successfully inserted {len(businesses_to_insert)} records.")
    except Exception as e:
        db.rollback()
        print(f"Error inserting to database: {e}")
    finally:
        db.close()

async def main():
    try:
        data = await fetch_osm_data()
        process_and_insert(data)
    except Exception as e:
        print(f"Crawler failed: {e}")

if __name__ == "__main__":
    asyncio.run(main())

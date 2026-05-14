import os
import random
import time
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.db.models import Business
from duckduckgo_search import DDGS

from dotenv import load_dotenv

load_dotenv()

SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/urbanpulse")
engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def enrich():
    db = SessionLocal()
    # We will process a larger batch, but since DDG might rate limit, we add small sleep
    # We will prioritize ones without images.
    businesses = db.query(Business).filter(Business.image_url == None).all()
    print(f"Found {len(businesses)} businesses to enrich.")
    
    for b in businesses:
        try:
            # Assign random unsplash images based on category
            if b.category and b.category.value == "cafe":
                images = [
                    "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1525610553991-2bede1a236e2?q=80&w=800&auto=format&fit=crop"
                ]
            elif b.category and b.category.value == "bar":
                images = [
                    "https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=800&auto=format&fit=crop"
                ]
            else:
                images = [
                    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=800&auto=format&fit=crop"
                ]
                
            random.seed(b.id)
            b.image_url = random.choice(images)
            b.rating = round(random.uniform(3.8, 4.9), 1)
            
            db.commit()
            # use a safe print to avoid cp1252 errors on windows
            safe_name = b.name.encode('ascii', 'ignore').decode('ascii') if b.name else "Unknown"
            print(f"Updated {safe_name} with rating {b.rating}")
        except Exception as e:
            print(f"Error: {e}")
            db.rollback()

if __name__ == "__main__":
    enrich()

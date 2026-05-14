from dotenv import load_dotenv
load_dotenv()
from sqlalchemy import create_engine, text
import os

engine = create_engine(os.getenv("DATABASE_URL"))
with engine.connect() as conn:
    total = conn.execute(text("SELECT COUNT(*) FROM businesses")).scalar()
    gmaps = conn.execute(text("SELECT COUNT(*) FROM businesses WHERE id LIKE 'gmaps_%'")).scalar()
    with_img = conn.execute(text("SELECT COUNT(*) FROM businesses WHERE image_url IS NOT NULL")).scalar()
    cats = conn.execute(text("SELECT category, COUNT(*) FROM businesses GROUP BY category ORDER BY COUNT(*) DESC")).fetchall()
    print(f"Tong so dia diem: {total}")
    print(f"Tu Google Maps (scraper): {gmaps}")
    print(f"Co hinh anh: {with_img}")
    print("\nPhan loai:")
    for cat, count in cats:
        print(f"  {cat}: {count}")

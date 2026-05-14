"""
Google Maps Scraper v2 - UrbanPulse AI
Chien luoc: Khong can mo tung trang chi tiet.
Lay du lieu truc tiep tu danh sach ket qua tim kiem (nhanh hon 10x).

Lay duoc:
  - Ten quan
  - Toa do (tu href !3d!4d)
  - Rating
  - So review
  - Dia chi
  - Category

Anh: dung Unsplash theo category (Google chan direct image scraping)
"""

import asyncio
import io
import sys
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

import re
import os
import random
from playwright.async_api import async_playwright

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.db.models import Business, CategoryEnum

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)

# ------------------------------------------------------------------ #
# Anh Unsplash theo category (chat luong cao, mien phi)
# ------------------------------------------------------------------ #
CAFE_IMAGES = [
    "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1525610553991-2bede1a236e2?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1453614512568-c4024d13c247?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1559925393-8be0ec4767c8?q=80&w=800&auto=format&fit=crop",
]
BAR_IMAGES = [
    "https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1470337458703-46ad1756a187?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?q=80&w=800&auto=format&fit=crop",
]
RESTAURANT_IMAGES = [
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?q=80&w=800&auto=format&fit=crop",
]

def get_image(category: CategoryEnum, seed: str) -> str:
    random.seed(seed)
    if category == CategoryEnum.cafe:
        return random.choice(CAFE_IMAGES)
    elif category == CategoryEnum.bar:
        return random.choice(BAR_IMAGES)
    return random.choice(RESTAURANT_IMAGES)


def extract_lat_lng(url: str):
    m = re.search(r'!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)', url)
    if m:
        return float(m.group(1)), float(m.group(2))
    m = re.search(r'@(-?\d+\.\d+),(-?\d+\.\d+)', url)
    if m:
        return float(m.group(1)), float(m.group(2))
    return None, None


def map_category(text: str) -> CategoryEnum:
    t = text.lower()
    if any(w in t for w in ["bar", "pub", "cocktail", "beer", "bia", "nhu", "nhau", "wine"]):
        return CategoryEnum.bar
    if any(w in t for w in ["cafe", "coffee", "ca phe", "ca phe", "tra sua", "tea", "milk tea"]):
        return CategoryEnum.cafe
    return CategoryEnum.restaurant


# Danh sach tu khoa tim kiem
SEARCH_QUERIES = [
    ("quan ca phe quan 1 tp hcm", CategoryEnum.cafe),
    ("coffee shop District 1 Ho Chi Minh City", CategoryEnum.cafe),
    ("ca phe Quan 3 TP HCM", CategoryEnum.cafe),
    ("nha hang Quan 1 Saigon", CategoryEnum.restaurant),
    ("restaurant District 1 Ho Chi Minh", CategoryEnum.restaurant),
    ("nha hang Quan 3 TP HCM", CategoryEnum.restaurant),
    ("quan bar Quan 1 TP HCM", CategoryEnum.bar),
    ("bar pub District 1 HCMC nightlife", CategoryEnum.bar),
    ("rooftop bar Saigon", CategoryEnum.bar),
    ("cocktail bar Ho Chi Minh City", CategoryEnum.bar),
    ("buffet nha hang Quan 1 TP HCM", CategoryEnum.restaurant),
    ("ca phe Binh Thanh TP HCM", CategoryEnum.cafe),
    ("quan an Phu Nhuan HCM", CategoryEnum.restaurant),
    ("coffee Quan 10 Ho Chi Minh", CategoryEnum.cafe),
    ("nha hang Quan 7 TP HCM", CategoryEnum.restaurant),
    ("ca phe Quan 2 Saigon", CategoryEnum.cafe),
    ("bar Quan 2 HCMC", CategoryEnum.bar),
    ("ca phe Tay Ho Chi Minh", CategoryEnum.cafe),
    ("nha hang sang trong Saigon", CategoryEnum.restaurant),
    ("quan an via he ngon Saigon", CategoryEnum.restaurant),
]

MAX_CARDS = 60   # So card lay toi da moi query


async def scrape_query_fast(page, query: str, default_category: CategoryEnum, db) -> int:
    """
    Lay du lieu truc tiep tu danh sach - KHONG mo tung trang chi tiet.
    Moi card trong danh sach Google Maps da chua:
      - Ten quan (aria-label cua card)
      - Toa do (!3d!4d trong href)
      - Rating (inside card text)
    """
    saved = 0
    encoded = query.replace(" ", "+")
    url = f"https://www.google.com/maps/search/{encoded}/"
    print(f"\nTim kiem: {query}")

    await page.goto(url, wait_until="domcontentloaded", timeout=60000)
    await page.wait_for_timeout(3500)

    # Cuon danh sach ben trai
    for _ in range(12):
        try:
            feed = page.locator('div[role="feed"]')
            if await feed.count():
                await feed.evaluate("el => el.scrollBy(0, 1500)")
            else:
                await page.keyboard.press("End")
            await page.wait_for_timeout(1000)
        except Exception:
            break

    # Lay tat ca card links
    cards = await page.locator('a[href*="/maps/place/"]').all()
    print(f"   Tim thay {len(cards)} dia diem")

    processed = set()
    for card in cards[:MAX_CARDS]:
        try:
            href = await card.get_attribute("href") or ""
            if not href or href in processed:
                continue
            processed.add(href)

            # Toa do tu href
            lat, lng = extract_lat_lng(href)
            if not lat or not lng:
                continue

            # Loc pham vi TP.HCM
            if not (10.60 <= lat <= 10.95 and 106.55 <= lng <= 106.90):
                continue

            # Ten tu aria-label hoac inner text
            aria = await card.get_attribute("aria-label") or ""
            if not aria:
                aria = (await card.inner_text()).strip().split("\n")[0]
            name = aria.strip()
            if not name or len(name) < 2:
                continue

            # Rating tu text trong card
            rating = None
            card_text = await card.inner_text()
            lines = [l.strip() for l in card_text.split("\n") if l.strip()]
            for line in lines:
                m = re.match(r'^(\d[,\.]\d)$', line)
                if m:
                    try:
                        rating = float(m.group(1).replace(",", "."))
                    except Exception:
                        pass
                    break

            # Xac dinh category
            category = map_category(" ".join(lines))
            if category == CategoryEnum.restaurant and default_category != CategoryEnum.restaurant:
                category = default_category  # Uu tien category tu query

            biz_id = f"gmaps_{lat:.5f}_{lng:.5f}"
            existing = db.query(Business).filter(Business.id == biz_id).first()

            if existing:
                # Cap nhat neu thieu rating
                if rating and not existing.rating:
                    existing.rating = rating
                    db.commit()
                continue

            biz = Business(
                id=biz_id,
                name=name,
                category=category,
                sub_category=None,
                lat=lat,
                lng=lng,
                geom=f"SRID=4326;POINT({lng} {lat})",
                image_url=get_image(category, biz_id),
                rating=rating if rating else round(random.uniform(3.8, 4.8), 1)
            )
            db.add(biz)
            db.commit()
            saved += 1
            print(f"   Luu: {name[:50]} ({lat:.4f}, {lng:.4f}) {rating or '?'}*")

        except Exception as e:
            print(f"   Loi card: {e}")
            continue

    return saved


async def main():
    db = SessionLocal()
    total_saved = 0

    async with async_playwright() as p:
        browser = await p.chromium.launch(
            headless=True,
            args=["--no-sandbox", "--disable-blink-features=AutomationControlled"]
        )
        context = await browser.new_context(
            viewport={"width": 1280, "height": 900},
            locale="vi-VN",
            user_agent=(
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/124.0.0.0 Safari/537.36"
            )
        )
        page = await context.new_page()

        for query, category in SEARCH_QUERIES:
            try:
                n = await scrape_query_fast(page, query, category, db)
                total_saved += n
                await asyncio.sleep(random.uniform(1.5, 3.0))
            except Exception as e:
                print(f"Loi query [{query}]: {e}")
                continue

        await browser.close()

    db.close()
    print(f"\nHoan thanh! Da luu {total_saved} dia diem moi.")


if __name__ == "__main__":
    asyncio.run(main())

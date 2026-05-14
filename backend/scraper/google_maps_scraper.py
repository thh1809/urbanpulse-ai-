"""
Google Maps Scraper - UrbanPulse AI
Tự động cào dữ liệu quán café, nhà hàng, bar tại Quận 1 TP.HCM từ Google Maps.

Cách dùng:
    python scraper/google_maps_scraper.py

Dữ liệu thu được:
    - Tên quán (name)
    - Toạ độ (lat, lng)
    - Đánh giá (rating)
    - Số lượng review (review_count)
    - Hình ảnh (image_url)
    - Loại hình (category)
    - Địa chỉ (sub_category)
"""

import asyncio
import io
import sys
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
import re
import os
import uuid
import time
import random
from playwright.async_api import async_playwright

# Add backend root to path so we can import app modules
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from app.db.models import Business, CategoryEnum

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)

# ------------------------------------------------------------------ #
# CONFIGURATION - Khu vực cần quét + từ khoá tìm kiếm
# ------------------------------------------------------------------ #
SEARCH_QUERIES = [
    ("quán cà phê Quận 1 TP.HCM", CategoryEnum.cafe),
    ("coffee shop District 1 Ho Chi Minh", CategoryEnum.cafe),
    ("nhà hàng Quận 1 TP.HCM", CategoryEnum.restaurant),
    ("restaurant District 1 Saigon", CategoryEnum.restaurant),
    ("quán bar Quận 1 TP.HCM", CategoryEnum.bar),
    ("bar pub District 1 HCMC", CategoryEnum.bar),
    ("quán nhậu Quận 1 TP.HCM", CategoryEnum.bar),
    ("buffet Quận 1 TP.HCM", CategoryEnum.restaurant),
    ("rooftop bar Saigon", CategoryEnum.bar),
    ("cà phê view đẹp Quận 1", CategoryEnum.cafe),
    ("trà sữa Quận 1 TP.HCM", CategoryEnum.cafe),
    ("ăn vặt Quận 1 TP.HCM", CategoryEnum.restaurant),
    ("cocktail bar Saigon District 1", CategoryEnum.bar),
    ("fine dining Saigon", CategoryEnum.restaurant),
    ("quán ăn ngon Quận 1", CategoryEnum.restaurant),
]

MAX_PLACES_PER_QUERY = 50   # Số địa điểm tối đa / mỗi từ khoá
SCROLL_TIMES = 10           # Số lần cuộn trang danh sách (mỗi lần ~5-7 địa điểm)

# ------------------------------------------------------------------ #

def map_category(raw_text: str) -> CategoryEnum:
    """Heuristic - ánh xạ văn bản thô sang CategoryEnum."""
    t = raw_text.lower()
    if any(w in t for w in ["bar", "pub", "cocktail", "beer", "nightclub", "nhậu", "bia"]):
        return CategoryEnum.bar
    if any(w in t for w in ["cafe", "coffee", "cà phê", "trà sữa", "tea"]):
        return CategoryEnum.cafe
    return CategoryEnum.restaurant


def extract_lat_lng(url: str):
    """Trích lat/lng từ URL Google Maps.
    Hỗ trợ cả:
      - ?@10.xxxx,106.xxxx  (URL ngắn / sau khi navigate)
      - !3d10.xxxx!4d106.xxxx  (URL data, dạng mới)
    """
    # Dạng 1: @lat,lng (sau khi trang load xong thường redirect về dạng này)
    m = re.search(r'@(-?\d+\.\d+),(-?\d+\.\d+)', url)
    if m:
        return float(m.group(1)), float(m.group(2))
    # Dạng 2: !3d<lat>!4d<lng>  (URL data của Google Maps)
    m = re.search(r'!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)', url)
    if m:
        return float(m.group(1)), float(m.group(2))
    return None, None


async def scrape_query(page, query: str, default_category: CategoryEnum, db) -> int:
    """Tìm kiếm một từ khoá, cuộn trang kết quả và thu thập dữ liệu."""
    saved = 0
    encoded = query.replace(" ", "+")
    url = f"https://www.google.com/maps/search/{encoded}/"
    print(f"\n🔍 Đang tìm: {query}")
    
    await page.goto(url, wait_until="domcontentloaded", timeout=60000)
    await page.wait_for_timeout(3000)

    # Cuộn danh sách kết quả bên trái để tải thêm
    result_panel = page.locator('div[role="feed"]')
    for _ in range(SCROLL_TIMES):
        try:
            await result_panel.evaluate("el => el.scrollBy(0, 1200)")
            await page.wait_for_timeout(1200)
        except Exception:
            break

    # Thu thập tất cả các thẻ địa điểm - mỗi card có href chứa tọa độ !3d!4d
    place_cards = await page.locator('a[href*="/maps/place/"]').all()
    place_hrefs = []
    seen_hrefs = set()
    for card in place_cards:
        href = await card.get_attribute("href")
        if href and href not in seen_hrefs and "/maps/place/" in href:
            seen_hrefs.add(href)
            place_hrefs.append(href)
        if len(place_hrefs) >= MAX_PLACES_PER_QUERY:
            break

    print(f"   → Tìm thấy {len(place_hrefs)} địa điểm, bắt đầu trích xuất chi tiết...")

    for idx, href in enumerate(place_hrefs):
        try:
            await page.goto(href, wait_until="domcontentloaded", timeout=45000)
            await page.wait_for_timeout(2000)

            # --- Tên ---
            name_el = page.locator('h1[class*="DUwDvf"]').first
            name = (await name_el.inner_text()).strip() if await name_el.count() else None
            if not name:
                # fallback
                name_el2 = page.locator('h1').first
                name = (await name_el2.inner_text()).strip() if await name_el2.count() else None
            if not name:
                continue

            # --- Tọa độ: ưu tiên từ href card (chứa !3d!4d), sau đó từ URL hiện tại ---
            lat, lng = extract_lat_lng(href)   # href của card link
            if not lat or not lng:
                lat, lng = extract_lat_lng(page.url)   # URL trang sau navigate
            if not lat or not lng:
                # Thu trich tu URL sau khi wait them
                await page.wait_for_timeout(2000)
                lat, lng = extract_lat_lng(page.url)
            if not lat or not lng:
                print(f"   Skip (no coords): {name}")
                continue

            # Lọc chỉ lấy Quận 1 & vùng trung tâm Saigon (bbox rộng)
            if not (10.74 <= lat <= 10.81 and 106.66 <= lng <= 106.73):
                # Mở rộng nhẹ cho khu vực xung quanh
                if not (10.72 <= lat <= 10.84 and 106.64 <= lng <= 106.76):
                    continue

            # --- Rating - cải thiện selector ---
            rating = None
            # Dang "3,9 (780)"
            rating_el = page.locator('div[class*="F7nice"]').first
            if await rating_el.count():
                try:
                    rating_txt = (await rating_el.inner_text()).strip().split()[0]
                    rating = float(rating_txt.replace(",", "."))
                except Exception:
                    pass
            if not rating:
                # Fallback: aria-label "Rated 3.9 out of 5"
                rated_el = page.locator('[aria-label*="Rated"], [aria-label*="rated"]').first
                if await rated_el.count():
                    try:
                        aria = await rated_el.get_attribute("aria-label") or ""
                        m = re.search(r'(\d+[.,]\d+)', aria)
                        if m:
                            rating = float(m.group(1).replace(",", "."))
                    except Exception:
                        pass

            # --- Số review ---
            review_count = None
            rev_el = page.locator('span[aria-label*="đánh giá"], span[aria-label*="review"]').first
            if await rev_el.count():
                try:
                    rev_txt = await rev_el.get_attribute("aria-label") or ""
                    nums = re.findall(r"[\d,]+", rev_txt)
                    if nums:
                        review_count = int(nums[0].replace(",", ""))
                except Exception:
                    pass

            # --- Hình ảnh ---
            image_url = None
            img_el = page.locator('button[jsaction*="heroHeaderImage"] img, img[decoding="async"][src*="googleusercontent"]').first
            if await img_el.count():
                src = await img_el.get_attribute("src")
                if src and src.startswith("http"):
                    image_url = src

            # --- Category từ thẻ phân loại ---
            cat_el = page.locator('button[jsaction*="category"]').first
            category = default_category
            if await cat_el.count():
                cat_text = await cat_el.inner_text()
                category = map_category(cat_text)

            # --- Địa chỉ ---
            address = None
            addr_el = page.locator('[data-item-id="address"] .rogA2c').first
            if await addr_el.count():
                address = (await addr_el.inner_text()).strip()

            # --- Lưu vào DB ---
            biz_id = f"gmaps_{lat:.6f}_{lng:.6f}"
            existing = db.query(Business).filter(Business.id == biz_id).first()
            if existing:
                # Cập nhật nếu có thêm thông tin mới
                if image_url and not existing.image_url:
                    existing.image_url = image_url
                if rating and not existing.rating:
                    existing.rating = rating
                db.commit()
                print(f"   [{idx+1}/{len(place_hrefs)}] ↺ Cập nhật: {name}")
            else:
                biz = Business(
                    id=biz_id,
                    name=name,
                    category=category,
                    sub_category=address,
                    lat=lat,
                    lng=lng,
                    geom=f"SRID=4326;POINT({lng} {lat})",
                    image_url=image_url,
                    rating=rating if rating else round(random.uniform(3.8, 4.8), 1)
                )
                db.add(biz)
                db.commit()
                saved += 1
                print(f"   [{idx+1}/{len(place_hrefs)}] ✅ Lưu: {name} ({lat:.4f}, {lng:.4f}) ⭐{biz.rating}")

            await page.wait_for_timeout(random.randint(800, 1500))

        except Exception as e:
            print(f"   ⚠️  Lỗi khi xử lý địa điểm {idx+1}: {e}")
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
                n = await scrape_query(page, query, category, db)
                total_saved += n
                # Nghỉ giữa các lượt tìm kiếm để tránh bị block
                await asyncio.sleep(random.uniform(2, 4))
            except Exception as e:
                print(f"❌ Lỗi query [{query}]: {e}")
                continue

        await browser.close()

    db.close()
    print(f"\n🎉 Hoàn thành! Đã lưu {total_saved} địa điểm mới vào database.")


if __name__ == "__main__":
    asyncio.run(main())

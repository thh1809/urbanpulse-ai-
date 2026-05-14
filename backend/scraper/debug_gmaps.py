"""
Debug script - Kiem tra URL va selector cua Google Maps hien tai
"""
import asyncio
import io
import sys
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
import re
from playwright.async_api import async_playwright

async def debug():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            viewport={"width": 1280, "height": 900},
            locale="vi-VN",
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
        )
        page = await context.new_page()

        # 1. Mo trang tim kiem
        print("1. Mo trang tim kiem...")
        await page.goto("https://www.google.com/maps/search/quan+ca+phe+quan+1+tp+hcm/", wait_until="domcontentloaded", timeout=60000)
        await page.wait_for_timeout(4000)

        # 2. Lay tat ca href cua ket qua
        links = await page.locator('a[href*="/maps/place/"]').all()
        hrefs = []
        for link in links[:3]:  # Chi lay 3 cai dau de debug
            href = await link.get_attribute("href")
            if href and href not in hrefs:
                hrefs.append(href)
        
        print(f"2. Tim thay {len(links)} links, lay 3 cai dau:")
        for h in hrefs:
            print(f"   {h[:100]}")

        # 3. Mo 1 dia diem de xem URL
        if hrefs:
            print(f"\n3. Mo dia diem dau tien...")
            await page.goto(hrefs[0], wait_until="domcontentloaded", timeout=45000)
            await page.wait_for_timeout(3000)
            
            current_url = page.url
            print(f"   URL hien tai: {current_url[:200]}")
            
            # Thu regex lat/lng
            m = re.search(r'@(-?\d+\.\d+),(-?\d+\.\d+)', current_url)
            if m:
                print(f"   LAT: {m.group(1)}, LNG: {m.group(2)}")
            else:
                print("   KHONG tim thay lat/lng trong URL!")
                # Thu tim trong meta tags
                meta_url = await page.evaluate("() => document.querySelector('meta[property=\"og:url\"]')?.content")
                print(f"   og:url: {meta_url}")
                canonical = await page.evaluate("() => document.querySelector('link[rel=\"canonical\"]')?.href")
                print(f"   canonical: {canonical}")

            # 4. Kiem tra selector ten quan
            print("\n4. Tim ten quan...")
            selectors_to_try = ['h1[class*="DUwDvf"]', 'h1', '.fontHeadlineLarge', '[data-attrid="title"]']
            for sel in selectors_to_try:
                el = page.locator(sel).first
                if await el.count() > 0:
                    text = await el.inner_text()
                    print(f"   [{sel}]: '{text[:80]}'")
                    break

            # 5. Kiem tra rating
            print("\n5. Tim rating...")
            rating_sels = ['div[class*="F7nice"]', 'span[class*="Aq14fc"]', '[aria-label*="sao"], [aria-label*="star"]']
            for sel in rating_sels:
                el = page.locator(sel).first
                if await el.count() > 0:
                    text = await el.inner_text()
                    aria = await el.get_attribute("aria-label")
                    print(f"   [{sel}]: text='{text[:50]}' aria='{aria}'")
                    break

            # 6. Lay screenshot de xem
            await page.screenshot(path="debug_gmaps.png")
            print("\n6. Screenshot luu tai: debug_gmaps.png")

        await browser.close()

asyncio.run(debug())

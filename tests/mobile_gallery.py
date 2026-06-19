import asyncio
from playwright.async_api import async_playwright
import os

async def capture_mobile_gallery():
    async with async_playwright() as p:
        browser = await p.chromium.launch()

        devices = [
            {"name": "iPhone_SE", "user_agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 10_3_1 like Mac OS X) AppleWebKit/603.1.30 (KHTML, like Gecko) Version/10.0 Mobile/14E304 Safari/602.1", "width": 375, "height": 667, "scale": 2},
            {"name": "iPhone_15_Pro", "user_agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1", "width": 393, "height": 852, "scale": 3},
            {"name": "Pixel_8", "user_agent": "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Mobile Safari/537.36", "width": 412, "height": 915, "scale": 2.6},
            {"name": "Samsung_S24", "user_agent": "Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Mobile Safari/537.36", "width": 360, "height": 780, "scale": 3},
        ]

        for device in devices:
            context = await browser.new_context(
                viewport={"width": device["width"], "height": device["height"]},
                device_scale_factor=device["scale"],
                user_agent=device["user_agent"]
            )
            page = await context.new_page()

            try:
                await page.goto("http://localhost:3000", wait_until="networkidle", timeout=15000)
            except:
                await page.goto("http://localhost:3000", wait_until="load", timeout=15000)

            await page.wait_for_timeout(3000)

            # Find the Hero section by its ID or class and scroll it into view
            # Based on previous inspection, it might be inside InvestmentsHeroWrapper
            await page.evaluate("window.scrollTo(0, 800)") # Scroll down past search/shortcuts
            await page.wait_for_timeout(1000)

            await page.screenshot(path=f"mobile_verify_{device['name']}.png")
            print(f"Captured {device['name']}")
            await context.close()

        await browser.close()

if __name__ == "__main__":
    asyncio.run(capture_mobile_gallery())

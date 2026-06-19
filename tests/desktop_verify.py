import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={'width': 1920, 'height': 1080})
        await page.goto('http://localhost:3000')
        await asyncio.sleep(5)
        await page.screenshot(path='desktop_verify_final.png', full_page=False)
        await browser.close()

asyncio.run(run())

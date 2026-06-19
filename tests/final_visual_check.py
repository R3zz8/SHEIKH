import asyncio
from playwright.async_api import async_playwright

async def run_verification():
    async with async_playwright() as p:
        browser = await p.chromium.launch()

        devices = [
            {"name": "iPhone_15_Pro", "width": 393, "height": 852, "scale": 3},
            {"name": "Desktop_Full", "width": 1920, "height": 1080, "scale": 1}
        ]

        for device in devices:
            context = await browser.new_context(
                viewport={"width": device["width"], "height": device["height"]},
                device_scale_factor=device.get("scale", 1)
            )
            page = await context.new_page()

            try:
                await page.goto("http://localhost:3000", timeout=60000)
                await page.wait_for_selector("h1", state="visible")
                await asyncio.sleep(2)

                # Take screenshot of the Hero section specifically
                # The previous screenshot showed the shortcut grid, likely due to layout positioning
                h1 = page.locator("h1")
                # Navigate up to the section
                hero = h1.locator("xpath=ancestor::section")

                await hero.scroll_into_view_if_needed()
                await asyncio.sleep(2)

                await hero.screenshot(path=f"final_verify_{device['name']}.png")
                print(f"Captured {device['name']}")
            except Exception as e:
                print(f"Failed to capture {device['name']}: {e}")
            finally:
                await context.close()

        await browser.close()

if __name__ == "__main__":
    asyncio.run(run_verification())

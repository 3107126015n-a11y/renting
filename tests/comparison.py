"""Run with python3 tests/comparison.py (requires Playwright and Chromium)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright


def check(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 820})
    page.set_default_timeout(4000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("https://**", lambda route: route.abort())
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    assert page.locator("#list .card").count() == 43, errors
    page.click("#compare")
    assert "打开房源" in page.inner_text("#compareBody")
    page.keyboard.press("Escape")
    page.fill("#keyword", "Russell Court")
    page.locator(".card").filter(has_text="8F").first.click()
    assert "£404" in page.inner_text("#sheet button.on")
    page.locator("#sheet button").filter(has_text="♡ 收藏").click()
    page.click("#sheet .close")
    page.select_option("#period", "month")
    assert "£1,750 / 月" in page.inner_text(".price")
    assert "£1750/月" in page.inner_text("#map")
    page.locator(".card").filter(has_text="GF").first.click()
    page.locator("#sheet button").filter(has_text="♡ 收藏").click()
    old_score = int(page.inner_text(".card.on .badge"))
    page.click("#studentMark")
    assert int(page.inner_text(".card.on .badge")) > old_score
    page.reload()
    page.fill("#keyword", "学生公寓")
    assert page.locator(".card").count() == 1
    assert "GF" in page.inner_text(".card")
    page.click("header button.end")
    page.eval_on_selector_all("#box input", "(inputs) => inputs.forEach((el,i) => el.value = i===3 ? 60 : 0)")
    page.click("#box button:last-of-type")
    page.fill("#keyword", "Paramount")
    page.click("#compare")
    assert page.locator("#comparison thead th").count() == 3
    assert page.inner_text("#comparison tbody tr:nth-child(6) td") == "55 分"
    assert "是（手动标记）" in page.inner_text("#compareBody")
    assert "+£200" in page.inner_text("#compareBody")
    assert page.inner_text("#comparison .best") == "£1,750"
    assert page.evaluate("document.body.scrollWidth <= innerWidth")
    assert page.evaluate("comparison.scrollWidth <= comparison.clientWidth")
    page.click("#comparison .close")
    page.fill("#keyword", "学生公寓")
    page.click(".card")
    page.click("#studentMark")
    assert page.locator(".card").count() == 0
    page.click("#reset")
    page.click("#saved")
    assert page.locator(".card").count() == 2
    page.locator(".card").first.click()
    page.locator("#sheet button").filter(has_text="已收藏").click()
    page.click("#compare")
    assert "再收藏" in page.inner_text("#compareBody")
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    handler = partial(SimpleHTTPRequestHandler, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which("chromium"))
        for width in (1440, 375):
            check(browser, width)
            print(f"{width}px OK")
        browser.close()
        server.shutdown()

"""Run python3 tests/halls.py with Playwright and Chromium installed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright


def check(browser, base, width):
    page = browser.new_page(viewport={"width": width, "height": 850})
    page.set_default_timeout(4000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.route("https://**", lambda route: route.abort())
    page.goto(base + "#halls")
    assert page.locator(".hallCard").count() == 8, errors
    assert "32 条" in page.inner_text("#sub")
    zoom = page.evaluate("m.getZoom()")
    page.locator(".hallPin.group").first.click()
    page.wait_for_function("z => m.getZoom() > z", arg=zoom)
    page.wait_for_timeout(400)
    page.locator(".hallPin:not(.campus):not(.group)").first.click()
    assert page.locator(".hallPin.focused").count() == 1
    page.click(".hallBack")
    count = 0
    for i in range(8):
        page.locator(".hallCard").nth(i).click()
        assert "分钟" in page.inner_text(".hallRoute")
        assert page.locator(".hallPin").count() == 2
        for card in page.locator(".roomCard").all():
            card.scroll_into_view_if_needed()
            page.wait_for_function("img => img.naturalWidth>0", arg=card.locator('img').element_handle())
            label = card.locator("strong").inner_text()
            rent = card.locator(".hallFare").inner_text().split()[0]
            if width == 375 or i == 3:
                card.click()
                page.wait_for_function("document.querySelector('.roomPhoto')?.naturalWidth>0")
                assert label == page.inner_text("#box h2")
                assert rent in page.inner_text("#box .hallFare")
                assert "到 IOE" in page.inner_text("#box")
                assert page.evaluate("box.scrollWidth <= box.clientWidth")
                if count == 0:
                    page.click("#photoOpen")
                    page.wait_for_function("photoView.open && photoView.querySelector('img').naturalWidth > 560")
                    assert "/large/" in page.get_attribute("#photoView img", "src")
                    if width < 800:
                        page.click("#photoView button")
                    else:
                        page.keyboard.press("Escape")
                    assert page.evaluate("!photoView.open && box.open")
                page.keyboard.press("Escape")
            count += 1
        page.click(".hallBack")
    assert count == 32
    page.fill("#hallQ", "urbanest kings cross")
    page.select_option("#hallType", "studio")
    page.fill("#hallMax", "500")
    page.click(".hallCard")
    assert page.locator(".roomCard").count() == 2
    page.locator(".roomCard").first.click()
    assert "25,200.63" in page.inner_text("#box")
    page.click("#roomSave")
    page.reload()
    page.click("#hallSaved")
    assert page.locator(".hallCard").count() == 1
    page.click("#hallFilters [type=reset]")
    page.fill("#hallMax", "1")
    assert "没有符合" in page.inner_text("#list")
    page.click("#list button")
    assert page.locator(".hallCard").count() == 8
    assert page.evaluate("document.body.scrollWidth <= innerWidth")
    page.click('[data-mode="0"]')
    assert page.locator(".hallPin").count() == 0
    page.click('[data-mode="-1"]')
    assert page.locator(".card").count() == 43
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    handler = partial(SimpleHTTPRequestHandler, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which("chromium"))
        for width in (1440, 375):
            check(browser, f"http://127.0.0.1:{server.server_port}/", width)
            print(f"{width}px OK")
        browser.close()
        server.shutdown()

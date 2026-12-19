"""Run against a local production build with python -B -m unittest discover -s tests/browser."""

import os
import unittest

from playwright.sync_api import expect, sync_playwright

BASE_URL = os.environ.get("BASE_URL", "http://127.0.0.1:38147").rstrip("/")


def local_requests(route):
    url = route.request.url
    if url == BASE_URL + "/api/altin":
        route.fulfill(status=502, json={"error": "Fiyatlar alınamadı."})
    elif url.startswith(BASE_URL + "/"):
        route.continue_()
    else:
        route.abort()


class Storefront(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        playwright = sync_playwright().start()
        cls.addClassCleanup(playwright.stop)
        cls.browser = playwright.chromium.launch()
        cls.addClassCleanup(cls.browser.close)

    def visit(self, path, *, mobile=False):
        width, height = (390, 844) if mobile else (1440, 900)
        context = self.browser.new_context(
            base_url=BASE_URL, locale="tr-TR", timezone_id="Europe/Istanbul",
            viewport={"width": width, "height": height}, has_touch=mobile, is_mobile=mobile,
        )
        errors = []
        self.addCleanup(lambda: self.assertEqual(errors, []))
        self.addCleanup(context.close)
        context.on("weberror", lambda error: errors.append(str(error.error)))
        context.route("**/*", local_requests)
        page = context.new_page()
        page.set_default_timeout(10_000)
        self.assertEqual(page.goto(path).status, 200)
        # A failed price request must leave the hydrated storefront usable.
        expect(page.locator(".gold-market i")).to_have_text("VERİ YOK")
        return page

    def test_mobile_gold_showcase_and_favorites(self):
        page = self.visit("/", mobile=True)
        expect(page.locator(".collection-item").first).to_have_attribute("href", "/koleksiyonlar/bileklik")
        cards = page.locator(".featured .product")
        expect(cards.locator(".product-meta span:first-child")).to_have_text(
            ["Lale Bilezik", "Birlik Alyans", "Deniz Yolu Bileklik"]
        )
        for card, slug in zip(cards.all(), ["lale-bilezik", "birlik-alyans", "deniz-yolu-bileklik"]):
            expect(card).to_contain_text("Taşsız")
            expect(card.locator(".product-cta")).to_have_attribute("href", f"/urun/{slug}")
        cards.first.locator(".product-heart").tap()
        expect(cards.first.locator(".product-heart")).to_have_attribute("aria-pressed", "true")
        cards.first.locator("img").tap()
        expect(page).to_have_url(BASE_URL + "/urun/lale-bilezik")
        expect(page.locator(".detail-favorite")).to_have_attribute("aria-pressed", "true")
        page.reload()
        page.get_by_role("button", name="Favoriler, 1 ürün").tap()
        drawer = page.get_by_role("dialog")
        drawer.get_by_role("button", name="Lale Bilezik favorilerden çıkar").tap()
        expect(drawer).to_contain_text("Henüz kaydettiğiniz bir parça yok.")
        drawer.get_by_role("button", name="Favorileri kapat").tap()
        expect(page.locator(".detail-favorite")).to_have_attribute("aria-pressed", "false")

    def test_keyboard_search_and_product_gallery(self):
        page = self.visit("/")
        trigger = page.get_by_role("button", name="Arama", exact=True)
        trigger.press("Enter")
        search = page.get_by_role("textbox", name="Ürün arama")
        expect(search).to_be_focused()
        expect(page.locator("main")).to_have_js_property("inert", True)
        page.keyboard.press("Shift+Tab")
        page.keyboard.press("Shift+Tab")
        expect(page.locator('[role="dialog"] :focus')).to_have_count(1)
        page.keyboard.press("Escape")
        expect(trigger).to_be_focused()
        expect(page.locator("main")).to_have_js_property("inert", False)
        trigger.press("Enter")
        search.fill("  NR-YZ-1802  ")
        expect(page.get_by_role("status")).to_have_text("1 parça bulundu")
        page.get_by_role("link", name="Sonsuzluk Yüzüğü").click()
        expect(page.get_by_role("heading", level=1)).to_have_text("Sonsuzluk Yüzüğü")
        thumbnail = page.get_by_role("button", name="Ürün fotoğrafı 2")
        thumbnail.click()
        selected = thumbnail.locator("img").get_attribute("src")
        expect(page.locator(".detail-main-image img")).to_have_attribute("src", selected)
        zoom = page.get_by_role("button", name="Fotoğrafı büyüt")
        zoom.press("Enter")
        expect(page.get_by_role("dialog").locator("img")).to_have_attribute("src", selected)
        page.keyboard.press("Escape")
        expect(zoom).to_be_focused()

    def test_collection_filter_and_reset(self):
        page = self.visit("/koleksiyonlar")
        count = page.locator(".catalog-count")
        before = count.inner_text()
        page.get_by_role("button", name="Filtrele").click()
        drawer = page.get_by_role("dialog", name="Filtreler")
        drawer.locator("label").filter(has_text="Yüzük").click()
        drawer.get_by_role("button", name="Sonuçları gör").click()
        expect(count).not_to_have_text(before)
        categories = page.locator(".catalog-product-category")
        expect(categories.first).to_be_visible()
        self.assertTrue(all(text.startswith("Yüzük ·") for text in categories.all_text_contents()))
        page.get_by_role("button", name="Tümünü temizle").click()
        expect(count).to_have_text(before)

    def test_gold_does_not_regress_or_outlive_its_deadline(self):
        page = self.visit("/")
        page.clock.install(time="2026-01-02T11:59:00Z")
        page.clock.pause_at("2026-01-02T12:00:00Z")
        # The first quote has 90 seconds left. A stale replica responds on the next poll.
        timestamp = page.evaluate("Date.now()") - 86_400_000 + 90_000
        replies = iter([(timestamp, 101), (timestamp - 2000, 102)])

        def quote(route):
            updated, sell = next(replies)
            route.fulfill(json={
                "updatedAt": updated,
                "quotes": [{"buy": 100, "sell": sell, "change": 0}] * 6,
            })

        page.route("**/api/altin", quote)
        page.reload()
        value = page.locator(".gold-market-sample b")
        expect(value).to_contain_text("101,00")
        with page.expect_response(BASE_URL + "/api/altin"):
            page.clock.fast_forward(60_000)
        page.clock.fast_forward(29_999)
        expect(value).to_contain_text("101,00")
        page.clock.fast_forward(1)
        expect(page.locator(".gold-market i")).to_have_text("VERİ YOK")
        expect(value).to_have_text("—")

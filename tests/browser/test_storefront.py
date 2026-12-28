"""Run with python -B -m unittest discover -s tests/browser against a local production build.

Set STOREFRONT_STRICT=1 to fail on unresolved editorial findings as well as broken behavior.
"""

import os
import re
import unittest
from collections import defaultdict
from urllib.parse import urlsplit
from xml.etree import ElementTree

from playwright.sync_api import expect, sync_playwright

BASE_URL = os.environ.get("BASE_URL", "http://127.0.0.1:38147").rstrip("/")


def photo_source(path):
    # Only the size suffix of the imported photo IDs denotes a rendition.
    return re.sub(r"^(/catalog/photo-\d+-[a-f0-9]+)-\d+\.avif$", r"\1", path)


def gallery_findings(galleries):
    covers = defaultdict(list)
    for ref, images in galleries.items():
        covers[photo_source(images[0])].append(ref)
    groups = [", ".join(refs) for refs in covers.values() if len(refs) > 1]
    if groups:
        yield (f"{len(galleries)} üründe {len(covers)} kaynak fotoğraf var. "
               "Ortak gruplar — " + " | ".join(groups))

    shared, repeated = [], 0
    for ref, images in galleries.items():
        for path in images[1:]:
            source = photo_source(path)
            if source in covers:
                shared.append(ref)
            if source == photo_source(images[0]):
                repeated += 1
    if shared:
        yield (f"{len(set(shared))} galeride {len(shared)} ek kare ana fotoğraflardan geliyor. "
               f"{repeated} kare ürünün kendi ana fotoğrafının başka boyutu.")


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

    def report(self, findings):
        if not findings:
            return
        if os.environ.get("STOREFRONT_STRICT") == "1":
            self.fail("\n".join(findings))
        for finding in findings:
            print(f"::warning::{finding}")

    def test_public_links_and_store_details(self):
        page = self.visit("/iletisim")
        footer = page.locator(".footer-bottom")
        findings = []
        targets = set()
        for label in ("Gizlilik", "Yasal bilgiler"):
            href = footer.get_by_role("link", name=label, exact=True).get_attribute("href")
            self.assertRegex(href, r"^/[^/]", label)
            response = page.request.get(href, max_redirects=0)
            self.assertEqual(response.status, 200, href)
            targets.add(urlsplit(href).path)
        if "/sss" in targets or len(targets) < 2:
            findings.append("Gizlilik ve yasal bilgiler için ayrı sayfalar bulunamadı. " + ", ".join(sorted(targets)))

        links = [urlsplit(url) for url in page.locator(".header-contacts a, main a, footer a").evaluate_all("els => els.map(a => a.href)")]
        directions = [link.geturl() for link in links if link.hostname in {"maps.app.goo.gl", "www.google.com"}]
        self.assertTrue(directions, "Yol tarifi bağlantısı eksik")
        self.assertEqual(set(directions), {"https://maps.app.goo.gl/XMHqc4wnosTjipW1A"})
        hosts = {link.hostname for link in links}
        contacts = {
            "Telefon": any(link.scheme == "tel" and link.path for link in links),
            "WhatsApp": hosts.intersection({"wa.me", "api.whatsapp.com", "web.whatsapp.com"}),
            "Instagram": hosts.intersection({"instagram.com", "www.instagram.com"}),
        }
        missing = [name for name, present in contacts.items() if not present]
        if missing:
            findings.append("Eksik iletişim bağlantıları — " + ", ".join(missing))
        self.report(findings)

    def test_sitemap_and_product_galleries(self):
        page = self.visit("/")
        origin = page.locator('link[rel="canonical"]').get_attribute("href").rstrip("/")
        self.assertEqual(urlsplit(origin).scheme, "https")
        robots = page.request.get("/robots.txt")
        self.assertEqual(robots.status, 200)
        self.assertIn(f"Sitemap: {origin}/sitemap.xml", robots.text().splitlines())
        sitemap = page.request.get("/sitemap.xml")
        self.assertEqual(sitemap.status, 200)
        root = ElementTree.fromstring(sitemap.body())
        paths = set()
        galleries = {}
        findings = []
        for entry in root.findall("{*}url"):
            url = entry.findtext("{*}loc")
            self.assertTrue(url.startswith(origin + "/"), url)
            path = urlsplit(url).path
            self.assertNotIn(path, paths)
            paths.add(path)
            if not path.startswith("/urun/"):
                continue
            with self.subTest(product=path):
                self.assertEqual(page.goto(path).status, 200)
                expect(page.locator('link[rel="canonical"]')).to_have_attribute("href", url)
                ref = page.locator(".detail-copy .eyebrow").inner_text().split(" · ")[0]
                self.assertNotIn(ref, galleries)
                gallery = page.locator(".detail-gallery")
                main = gallery.locator(".detail-main-image img").get_attribute("src")
                self.assertTrue(main.startswith("/") and not main.startswith("//"))
                expect(page.locator('meta[property="og:image"]')).to_have_attribute("content", origin + main)
                self.assertEqual(entry.findtext("{*}image/{*}loc"), origin + main)
                thumbs = gallery.locator(".detail-thumbnails button")
                images = thumbs.locator("img").evaluate_all("els => els.map(i => i.getAttribute('src'))")
                self.assertTrue(images)
                self.assertEqual(images[0], main)
                self.assertEqual(len(images), len(set(images)))
                expect(thumbs.first).to_have_attribute("aria-pressed", "true")
                expect(gallery.locator(".detail-photo-count")).to_have_text(f"01 / {len(images):02d}")
                gallery.locator("img").evaluate_all("els => Promise.all(els.map(img => img.decode()))")
                galleries[ref] = images

        self.assertTrue(galleries)
        self.assertNotIn("/favoriler", paths)
        if urlsplit(origin).hostname.endswith(".vercel.app"):
            findings.append(f"Canonical adres hâlâ Vercel alan adını kullanıyor. {origin}")
        findings.extend(gallery_findings(galleries))
        self.report(findings)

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
        expect(count).to_have_text("5 parça")
        ring_types = [text.split(" · ")[0] for text in page.locator(".catalog-product-category").all_text_contents()]
        self.assertEqual(set(ring_types), {"Yüzük", "Tektaş", "Beştaş"})
        page.get_by_role("button", name="Tümünü temizle").click()
        expect(count).to_have_text(before)

    def test_filter_counts_follow_the_category_and_other_selections(self):
        page = self.visit("/koleksiyonlar/kolye")
        page.get_by_role("button", name="Filtrele").click()
        drawer = page.get_by_role("dialog", name="Filtreler")
        expect(drawer.locator("label").filter(has_text="Yüzük").locator("small")).to_have_text("0")
        expect(drawer.locator("label").filter(has_text="Vitrin").locator("small")).to_have_text("4")
        expect(drawer.locator("label").filter(has_text="Van Esintisi").locator("small")).to_have_text("0")

        self.assertEqual(page.goto("/koleksiyonlar").status, 200)
        page.get_by_role("button", name="Filtrele").click()
        drawer.locator("label").filter(has_text="Van Esintisi").click()
        expect(drawer.locator("label").filter(has_text="Bileklik").locator("small")).to_have_text("1")
        expect(drawer.locator("label").filter(has_text="Yüzük").locator("small")).to_have_text("0")
        expect(drawer.locator("label").filter(has_text="Vitrin").locator("small")).to_have_text("8")
        expect(drawer.get_by_role("button", name="Sonuçları gör")).to_have_text("Sonuçları gör 3")
        drawer.get_by_role("button", name="Sonuçları gör").click()
        expect(page.locator(".catalog-product")).to_have_count(3)
        for label in page.locator(".catalog-product-category").all_text_contents():
            self.assertTrue(label.endswith(" · Van Esintisi"))

    def test_diamonds_stay_with_rings_and_gold_models_are_illustrative(self):
        page = self.visit("/koleksiyonlar/pirlanta")
        cards = page.locator(".catalog-product-meta")
        expect(cards).to_have_count(4)
        for card in cards.all():
            expect(card).to_contain_text("Doğal pırlanta")
        expect(page.locator(".catalog-hero-image img")).to_have_attribute("src", "/catalog-diamond-ring.png")

        self.assertEqual(page.goto("/koleksiyonlar/kolye").status, 200)
        expect(page.locator(".catalog-product")).to_have_count(4)
        expect(page.locator(".catalog-hero-image img")).to_have_attribute("src", "/vitrin/sade-altin-zincir.webp")
        expect(page.locator(".catalog-product-detail")).to_have_text(["Sarı Altın · Temsili model"] * 4)
        page.get_by_role("button", name="Hızlı incele: Sade Altın Zincir Kolye").click()
        quick = page.get_by_role("dialog")
        expect(quick).to_contain_text("Temsili model")
        expect(quick.get_by_text("Ağırlık", exact=True)).to_have_count(0)
        quick.get_by_role("link", name="Ürün detayını incele").click()
        expect(page.locator(".detail-copy")).to_contain_text("Görsel temsilidir")
        expect(page.locator(".detail-copy").get_by_text("Altın ayarı", exact=True)).to_have_count(0)
        expect(page.locator(".detail-photo-count")).to_have_text("01 / 01")

        self.assertEqual(page.goto("/urun/ince-altin-halka-kupe").status, 200)
        expect(page.locator(".detail-main-image img")).to_have_attribute("src", "/catalog/ince-altin-halka-kupe.webp")
        expect(page.locator(".detail-copy")).to_contain_text("Temsili model")

        sitemap = page.request.get("/sitemap.xml").text()
        for slug in ("isik-damlasi-kolye", "ay-isigi-kolye", "sabah-isigi-kolye", "damla-pirlanta-kolye", "yildiz-tozu-kupe"):
            path = f"/urun/{slug}"
            self.assertNotIn(path, sitemap)
            self.assertEqual(page.request.get(path).status, 404)

    def test_header_contact_links(self):
        for mobile in (False, True):
            page = self.visit("/", mobile=mobile)
            contacts = page.locator(".site-header .header-contacts")
            for href in ("tel:+905304321013", "https://wa.me/905304321013"):
                link = contacts.locator(f'a[href="{href}"]')
                expect(link).to_be_visible()
                link.click(trial=True)

    def price_sequence(self, replies, *, mobile=False):
        """Each response contains a timestamp offset from the frozen clock and a gram sell price."""
        page = self.visit("/", mobile=mobile)
        page.clock.install(time="2026-01-02T19:58:00Z")
        page.clock.pause_at("2026-01-02T19:59:00Z")
        now = page.evaluate("Date.now()")
        responses = iter(replies)

        def quote(route):
            offset, sell = next(responses)
            route.fulfill(json={
                "updatedAt": now + offset,
                "quotes": [{"buy": 100 + i, "sell": sell + i, "change": 0} for i in range(6)],
            })

        page.route("**/api/altin", quote)
        page.reload()
        return page

    def test_gold_refresh_and_delayed_status_between_polls(self):
        # A 9m30s old quote must become delayed 30 seconds before the next poll.
        page = self.price_sequence([(-570_000, 101), (60_000, 111)], mobile=True)
        label = page.locator(".gold-market i")
        expect(label).to_have_text("GÖSTERGE")
        self.assertLessEqual(label.bounding_box()["width"], 1)
        page.locator(".gold-market-toggle").press("Enter")
        rows = page.locator(".gold-table-row")
        expect(rows.locator("span:first-child")).to_have_text([
            "Gram Altın", "Çeyrek Altın", "Yarım Altın", "Tam Altın", "Cumhuriyet Altını", "22 Ayar Bilezik",
        ])
        expect(rows.locator("span:nth-child(2)")).to_have_text([f"{100 + i},00 ₺" for i in range(6)])
        expect(rows.locator("span:nth-child(3)")).to_have_text([f"{101 + i},00 ₺" for i in range(6)])
        page.clock.fast_forward(29_999)
        expect(label).to_have_text("GÖSTERGE")
        page.clock.fast_forward(1)
        expect(label).to_have_text("GECİKMELİ")
        page.clock.fast_forward(30_000)
        expect(page.locator(".gold-market-sample b")).to_have_text("111,00 ₺")
        expect(label).to_have_text("GÖSTERGE")
        expect(rows.locator("span:nth-child(3)")).to_have_text([f"{111 + i},00 ₺" for i in range(6)])

    def test_gold_does_not_regress_or_outlive_its_deadline(self):
        # The first quote expires at Istanbul midnight in 61 minutes. A stale replica responds on the next poll.
        offset = -9 * 86_400_000
        page = self.price_sequence([(offset, 101), (offset - 2000, 102), (offset, 101)])
        value = page.locator(".gold-market-sample b")
        expect(value).to_contain_text("101,00")
        with page.expect_response(BASE_URL + "/api/altin"):
            page.clock.fast_forward(60_000)
        page.clock.fast_forward(3_599_999)
        expect(value).to_contain_text("101,00")
        page.clock.fast_forward(1)
        expect(page.locator(".gold-market i")).to_have_text("VERİ YOK")
        expect(value).to_have_text("—")

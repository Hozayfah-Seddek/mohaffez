#!/usr/bin/env python3
"""Zero-dependency scraper for https://www.mohaffez.com (New Google Sites).
Saves raw HTML, structured text/links JSON, sitemap.json, and full-res media into scrape/.
"""

from __future__ import annotations

import hashlib
import json
import mimetypes
import re
import ssl
import urllib.parse
import urllib.request
from collections import deque
from html.parser import HTMLParser
from pathlib import Path

BASE_URL = "https://www.mohaffez.com/"
ALLOWED_HOSTS = {"www.mohaffez.com", "mohaffez.com"}
ROOT = Path(__file__).resolve().parent.parent
SCRAPE_DIR = ROOT / "scrape"
PAGES_DIR = SCRAPE_DIR / "pages"
MEDIA_DIR = SCRAPE_DIR / "media"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept-Language": "ar,en;q=0.9",
}


class PageParser(HTMLParser):
    def __init__(self, base_url: str) -> None:
        super().__init__()
        self.base_url = base_url
        self.title = ""
        self._in_title = False
        self._skip_depth = 0
        self._current_block_tag: str | None = None
        self._current_block_text: list[str] = []
        self.blocks: list[dict[str, str]] = []
        self.links: list[dict[str, str]] = []
        self._current_link: dict[str, str] | None = None
        self.images: list[dict[str, str]] = []
        self.iframes: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr = {k: (v or "") for k, v in attrs}
        if tag in ("script", "style", "noscript", "svg"):
            self._skip_depth += 1
            return
        if self._skip_depth > 0:
            return

        if tag == "title":
            self._in_title = True
        elif tag in ("h1", "h2", "h3", "h4", "p", "li", "blockquote"):
            self._flush_block()
            self._current_block_tag = tag
        elif tag == "a":
            href = attr.get("href", "").strip()
            if href and not href.startswith(("javascript:", "#")):
                abs_href = urllib.parse.urljoin(self.base_url, href)
                self._current_link = {"href": abs_href, "text": ""}
        elif tag == "img":
            src = attr.get("src", "").strip()
            if src and not src.startswith("data:"):
                self.images.append({
                    "src": urllib.parse.urljoin(self.base_url, src),
                    "alt": attr.get("alt", "").strip(),
                })
        elif tag == "iframe":
            src = attr.get("src", "").strip()
            if src:
                self.iframes.append(urllib.parse.urljoin(self.base_url, src))

    def handle_endtag(self, tag: str) -> None:
        if tag in ("script", "style", "noscript", "svg"):
            self._skip_depth = max(0, self._skip_depth - 1)
            return
        if self._skip_depth > 0:
            return

        if tag == "title":
            self._in_title = False
        elif tag == self._current_block_tag:
            self._flush_block()
        elif tag == "a" and self._current_link is not None:
            self._current_link["text"] = " ".join(self._current_link["text"].split())
            self.links.append(self._current_link)
            self._current_link = None

    def handle_data(self, data: str) -> None:
        if self._skip_depth > 0:
            return
        if self._in_title:
            self.title += data
        if self._current_block_tag is not None:
            self._current_block_text.append(data)
        if self._current_link is not None:
            self._current_link["text"] += " " + data

    def _flush_block(self) -> None:
        if self._current_block_tag is not None:
            text = " ".join("".join(self._current_block_text).split())
            if text:
                self.blocks.append({"tag": self._current_block_tag, "text": text})
            self._current_block_tag = None
            self._current_block_text = []


def fetch(url: str) -> tuple[bytes, str]:
    req = urllib.request.Request(url, headers=HEADERS)
    ctx = ssl.create_default_context()
    with urllib.request.urlopen(req, timeout=25, context=ctx) as resp:
        return resp.read(), resp.headers.get("Content-Type", "")


def normalize_page_url(url: str) -> str | None:
    parsed = urllib.parse.urlsplit(url)
    if parsed.scheme not in ("http", "https"):
        return None
    if parsed.netloc.lower() not in ALLOWED_HOSTS:
        return None
    path = parsed.path or "/"
    if path != "/" and path.endswith("/"):
        path = path[:-1]
    return urllib.parse.urlunsplit(("https", "www.mohaffez.com", path, "", ""))


def slug_from_url(url: str) -> str:
    path = urllib.parse.unquote(urllib.parse.urlsplit(url).path).strip("/")
    if not path:
        return "home"
    slug = re.sub(r"[^\w\u0600-\u06FF-]+", "_", path)
    return slug.strip("_") or "page"


def upgrade_google_image_url(url: str) -> str:
    # Upgrade lh3/lh4/lh5/lh6.googleusercontent.com sizing params to =s0 (original full-res)
    if "googleusercontent.com" in url:
        return re.sub(r"=[a-zA-Z0-9_-]+$", "=s0", url)
    return url


def extract_bg_images(html: str) -> list[str]:
    urls = re.findall(r"https://lh[0-9]\.googleusercontent\.com/[^\"'\\)\s<>]+", html)
    return list(dict.fromkeys(urls))


def download_media(image_urls: list[str]) -> list[dict[str, str]]:
    manifest: list[dict[str, str]] = []
    seen_hashes: set[str] = set()

    for idx, orig_url in enumerate(image_urls, start=1):
        full_url = upgrade_google_image_url(orig_url)
        data: bytes | None = None
        ctype = ""
        used_url = full_url
        for candidate in (full_url, orig_url):
            try:
                data, ctype = fetch(candidate)
                used_url = candidate
                break
            except Exception:
                continue
        if data is None:
            manifest.append({"index": str(idx), "orig_url": orig_url, "error": "download_failed"})
            continue

        digest = hashlib.sha256(data).hexdigest()[:12]
        if digest in seen_hashes:
            continue
        seen_hashes.add(digest)

        mime = ctype.split(";")[0].strip().lower()
        ext = mimetypes.guess_extension(mime) or ".bin"
        if ext == ".jpe":
            ext = ".jpg"
        filename = f"img_{idx:03d}_{digest}{ext}"
        (MEDIA_DIR / filename).write_bytes(data)
        manifest.append({
            "file": filename,
            "bytes": str(len(data)),
            "mime": mime,
            "used_url": used_url,
            "orig_url": orig_url,
        })
    return manifest


def main() -> None:
    PAGES_DIR.mkdir(parents=True, exist_ok=True)
    MEDIA_DIR.mkdir(parents=True, exist_ok=True)

    queue: deque[str] = deque([BASE_URL])
    visited: set[str] = set()
    sitemap: list[dict[str, object]] = []
    all_images: dict[str, None] = {}

    while queue:
        url = queue.popleft()
        norm = normalize_page_url(url)
        if not norm or norm in visited:
            continue
        visited.add(norm)

        print(f"Fetching {norm}")
        try:
            raw, ctype = fetch(norm)
        except Exception as exc:
            print(f"  ERROR {norm}: {exc}")
            sitemap.append({"url": norm, "error": str(exc)})
            continue

        if "text/html" not in ctype.lower():
            continue

        html = raw.decode("utf-8", errors="replace")
        slug = slug_from_url(norm)
        (PAGES_DIR / f"{slug}.html").write_text(html, encoding="utf-8")

        parser = PageParser(norm)
        parser.feed(html)
        parser._flush_block()

        bg_imgs = extract_bg_images(html)
        for img in parser.images:
            all_images[img["src"]] = None
        for bg in bg_imgs:
            all_images[bg] = None

        internal_links: list[str] = []
        external_links: list[dict[str, str]] = []
        for link in parser.links:
            href = link["href"]
            n_href = normalize_page_url(href)
            if n_href:
                internal_links.append(n_href)
                if n_href not in visited:
                    queue.append(n_href)
            else:
                external_links.append(link)

        page_data = {
            "url": norm,
            "slug": slug,
            "title": " ".join(parser.title.split()),
            "blocks": parser.blocks,
            "images": parser.images,
            "bg_images": bg_imgs,
            "iframes": parser.iframes,
            "internal_links": sorted(set(internal_links)),
            "external_links": external_links,
        }
        (PAGES_DIR / f"{slug}.json").write_text(
            json.dumps(page_data, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        sitemap.append({
            "slug": slug,
            "url": norm,
            "title": page_data["title"],
            "blocks_count": len(parser.blocks),
            "images_count": len(parser.images),
            "external_links_count": len(external_links),
        })

    print(f"Crawled {len(sitemap)} pages. Downloading {len(all_images)} unique image URLs...")
    manifest = download_media(list(all_images.keys()))

    (SCRAPE_DIR / "sitemap.json").write_text(
        json.dumps(sitemap, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (MEDIA_DIR / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Done. Saved {len(sitemap)} pages and {len(manifest)} media entries.")


if __name__ == "__main__":
    main()

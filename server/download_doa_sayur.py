"""Download DOA Malaysia 'Pakej Teknologi Sayur-Sayuran' PDFs into server/guides/."""

import os
import re
import urllib.parse
import urllib.request

DOA_PAGE_URL = "https://www.doa.gov.my/index.php/pages/view/972?mid=48"
BASE_URL = "https://www.doa.gov.my"
OUTPUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "guides")


def fetch_text(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8", errors="replace")


def download_file(url: str, dest: str) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as resp, open(dest, "wb") as f:
        while True:
            chunk = resp.read(65536)
            if not chunk:
                break
            f.write(chunk)


def main() -> None:
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    html = fetch_text(DOA_PAGE_URL)
    bookshelves = sorted(
        set(re.findall(r"/doa/modules_resources/bookshelf/pt_sayur_[^\"'\s>]+/index\.html", html))
    )
    print(f"Found {len(bookshelves)} Sayur-Sayuran bookshelves.")

    downloaded = 0
    for rel_path in bookshelves:
        shelf_url = urllib.parse.urljoin(BASE_URL, rel_path)
        try:
            shelf_html = fetch_text(shelf_url)
            pdf_matches = re.findall(r"[^\"'\s<>]+\.pdf", shelf_html, flags=re.IGNORECASE)
            if not pdf_matches:
                print(f"[SKIP] No PDF link found in {shelf_url}")
                continue
            pdf_rel = pdf_matches[0]
            pdf_url = urllib.parse.urljoin(shelf_url, pdf_rel)
            filename = os.path.basename(urllib.parse.urlparse(pdf_url).path)
            dest = os.path.join(OUTPUT_DIR, filename)
            if os.path.exists(dest) and os.path.getsize(dest) > 0:
                print(f"[EXISTS] {filename}")
                downloaded += 1
                continue
            download_file(pdf_url, dest)
            size_kb = os.path.getsize(dest) // 1024
            print(f"[OK] {filename} ({size_kb} KB)")
            downloaded += 1
        except Exception as exc:
            print(f"[ERR] {shelf_url}: {exc}")

    print(f"Done. {downloaded}/{len(bookshelves)} PDFs ready in {OUTPUT_DIR}")


if __name__ == "__main__":
    main()

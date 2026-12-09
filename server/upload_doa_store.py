"""Manually index the PDFs in guides/ into a Gemini File Search Store.

Usage:
    set GEMINI_API_KEY=your_key
    python upload_doa_store.py

Prints FILE_SEARCH_STORE_NAME to add as an environment variable on Render.
"""

import os
import time
from google import genai

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
GUIDE_DIRS = [os.path.join(BASE_DIR, "guides")]
STORE_DISPLAY_NAME = "doa-sayur-chili-guides-v1"


def main() -> None:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise SystemExit("GEMINI_API_KEY environment variable is required.")

    client = genai.Client(api_key=api_key, http_options={"api_version": "v1beta"})
    existing_store = os.environ.get("FILE_SEARCH_STORE_NAME")

    if existing_store:
        store_name = existing_store
        print(f"Using existing File Search Store: {store_name}")
    else:
        store = client.file_search_stores.create(
            config={
                "display_name": STORE_DISPLAY_NAME,
                "embedding_model": "models/gemini-embedding-2",
            }
        )
        store_name = store.name
        print(f"Created File Search Store: {store_name}")

    pdf_paths = []
    for folder in GUIDE_DIRS:
        if not os.path.isdir(folder):
            continue
        for name in sorted(os.listdir(folder)):
            if name.lower().endswith(".pdf"):
                pdf_paths.append(os.path.join(folder, name))

    if not pdf_paths:
        raise SystemExit("No PDF files found in guides/. Run download_doa_sayur.py first.")

    print(f"Uploading {len(pdf_paths)} PDF guides to {store_name}...")
    for path in pdf_paths:
        filename = os.path.basename(path)
        print(f"  -> Indexing {filename}...", end=" ", flush=True)
        op = client.file_search_stores.upload_to_file_search_store(
            file=path,
            file_search_store_name=store_name,
            config={"display_name": filename},
        )
        while not op.done:
            time.sleep(3)
            op = client.operations.get(op)
        print("done")

    print("\nAll guides indexed! Add this environment variable on Render:")
    print(f"FILE_SEARCH_STORE_NAME={store_name}")


if __name__ == "__main__":
    main()

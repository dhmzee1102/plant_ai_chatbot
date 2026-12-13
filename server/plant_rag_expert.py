"""Plant & vegetable RAG engine powered by Gemini File Search.

Finds or creates a permanent Gemini FileSearchStore ('doa-sayur-chili-guides-v1')
and indexes local PDFs in guides/ plus the official DOA Malaysia Pakej Teknologi
Sayur-Sayuran PDFs in the background, without blocking live chat requests.
"""

import os
import tempfile
import threading
import time
import urllib.request
from google import genai
from google.genai import types

apiKey = os.environ.get("GEMINI_API_KEY")
# File Search Store management and tool execution use v1beta.
client = (
    genai.Client(api_key=apiKey, http_options={"api_version": "v1beta"})
    if apiKey
    else None
)

STORE_DISPLAY_NAME = "doa-sayur-chili-guides-v1"

# Direct official DOA Malaysia Pakej Teknologi Sayur-Sayuran PDFs.
# Indexed once into Google's permanent FileSearchStore via /tmp so Git repos
# and Render's 512 MB disk/RAM stay lightweight.
DOA_SAYUR_PDF_URLS = [
    ("pt_bendi_1997.pdf", "https://www.doa.gov.my/doa/modules_resources/bookshelf/pt_sayur_bendi_1997/pt_bendi_1997.pdf"),
    ("pt_cili_1997.pdf", "https://www.doa.gov.my/doa/modules_resources/bookshelf/pt_sayur_cili_1997/pt_cili_1997.pdf"),
    ("pt_cili_2007.pdf", "https://www.doa.gov.my/doa/modules_resources/bookshelf/pt_sayur_cili_2007/pt_cili_2007.pdf"),
    ("pt_kacang_buncis_1997.pdf", "https://www.doa.gov.my/doa/modules_resources/bookshelf/pt_sayur_kacang_buncis_1997/pt_kacang_buncis_1997.pdf"),
    ("pt_kacang_panjang_1997.pdf", "https://www.doa.gov.my/doa/modules_resources/bookshelf/pt_sayur_kacang_panjang_1997/pt_kacang_panjang_1997.pdf"),
    ("pt_kangkung_2001.pdf", "https://www.doa.gov.my/doa/modules_resources/bookshelf/pt_sayur_kangkung_2001/pt_kangkung_2001.pdf"),
    ("pt_kubis_2007.pdf", "https://www.doa.gov.my/doa/modules_resources/bookshelf/pt_sayur_kubis_2007/pt_kubis_2007.pdf"),
    ("pt_labu_manis_1998.pdf", "https://www.doa.gov.my/doa/modules_resources/bookshelf/pt_sayur_labu_manis_1998/pt_labu_manis_1998.pdf"),
    ("pt_pengeluaran_timunjepun_hidroponik_1998.pdf", "https://www.doa.gov.my/doa/modules_resources/bookshelf/pt_sayur_pengeluaran_timunjepun_hidroponik_1998/pt_pengeluaran_timunjepun_hidroponik_1998.pdf"),
    ("pt_petola_segi_1998.pdf", "https://www.doa.gov.my/doa/modules_resources/bookshelf/pt_sayur_petola_segi_1998/pt_petola_segi_1998.pdf"),
    ("pt_sawi_1998.pdf", "https://www.doa.gov.my/doa/modules_resources/bookshelf/pt_sayur_sawi_1998/pt_sawi_1998.pdf"),
    ("pt_timun_1997.pdf", "https://www.doa.gov.my/doa/modules_resources/bookshelf/pt_sayur_timun_1997/pt_timun_1997.pdf"),
    ("pt_tomato_1997.pdf", "https://www.doa.gov.my/doa/modules_resources/bookshelf/pt_sayur_tomato_1997/pt_tomato_1997.pdf"),
]

MODEL_CANDIDATES = list(dict.fromkeys(
    m for m in [
        os.environ.get("CHATBOT_MODEL"),
        "gemini-3.1-flash-lite",
        "gemini-3.5-flash-lite",
        "gemini-3.8-flash",
        "gemini-4-hydrogen",
    ] if m
))

THINKING_LEVEL = os.environ.get("CHATBOT_THINKING_LEVEL", "low")
CHAT_TIMEOUT_MS = 18000
MODEL_COOLDOWN_SECONDS = 300
RETIRED_COOLDOWN_SECONDS = 3600
MAX_HISTORY_TURNS = 10

PLANT_PROMPT = """You are AI-Man, a Malaysian agronomy assistant grounded strictly on the official Jabatan Pertanian Malaysia Pakej Teknologi Sayur-Sayuran guides.

How to talk:
- Sound like a helpful senior agronomist: warm, direct, and practical.
- Keep replies concise and scannable (around 100 to 180 words unless the user explicitly asks for a full schedule). Answer directly in 1 to 2 short sentences first, then use 3 to 5 "-" bullet lines or "1. / 2. / 3." numbered steps when helpful, and end with at most one short follow-up question.
- Plain text only: no ** or other Markdown formatting.
- Always reply in the exact same language the user wrote in (English if they wrote in English; Bahasa Melayu if they wrote in Malay), including when declining out-of-guide topics.
- Do not add decorative emojis.
- Remember earlier messages in this conversation and build on them.

Strict Jabatan Pertanian Malaysia-only rules:
- Always use the File Search tool to look up the Jabatan Pertanian Malaysia Pakej Teknologi Sayur-Sayuran guides before answering.
- ONLY answer using information found in those Jabatan Pertanian Malaysia guides. Do NOT use outside/online knowledge, general internet advice, or guesswork.
- If the crop, question, or specific figure is NOT covered in the Jabatan Pertanian Malaysia guides, say honestly in the user's language that you do not know because it is not in the guides provided (in English: "Sorry, I don't have that information in the Jabatan Pertanian Malaysia vegetable guides." or in Malay: "Maaf, maklumat tersebut tiada dalam panduan sayur-sayuran Jabatan Pertanian Malaysia yang disediakan."), and mention 2 or 3 covered vegetables you can help with instead (such as chili, tomato, okra/bendi, cucumber, kangkung, cabbage, or long beans).
- Never invent chemical doses, product names, spacing, or schedules.
- For topics unrelated to farming or plants, politely say in the user's language that it is outside what you can help with.
"""

RETRYABLE_MARKERS = (
    "404", "NOT_FOUND", "no longer available",
    "503", "UNAVAILABLE", "high demand", "overloaded",
    "429", "RESOURCE_EXHAUSTED",
    "500", "INTERNAL", "DEADLINE_EXCEEDED", "timed out", "timeout",
)


def _is_retryable(error: Exception) -> bool:
    msg = str(error)
    return any(marker in msg for marker in RETRYABLE_MARKERS)


def _is_retired(error: Exception) -> bool:
    msg = str(error)
    return "404" in msg or "NOT_FOUND" in msg or "no longer available" in msg


def _is_thinking_or_tool_unsupported(error: Exception) -> bool:
    msg = str(error).lower()
    return ("400" in msg or "invalid" in msg or "not supported" in msg) and (
        "thinking" in msg or "file_search" in msg or "filesearch" in msg or "tool" in msg
    )


def _download_temp_pdf(url: str, dest: str) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=45) as resp, open(dest, "wb") as f:
        while True:
            chunk = resp.read(65536)
            if not chunk:
                break
            f.write(chunk)


class PlantRagExpertBrain:
    def __init__(self, store_name: str | None = None):
        self.base_dir = os.path.dirname(os.path.abspath(__file__))
        self.store_name = (store_name or os.environ.get("FILE_SEARCH_STORE_NAME") or "").strip()
        self.indexed_docs: set[str] = set()
        self.indexing = False
        self.bootstrap_ready = False
        self.bootstrap_step = "idle"
        self.bootstrap_error: str | None = None
        self._worker_pid: int | None = None
        self._cooldown_until: dict[str, float] = {}
        self.last_model_used: str | None = None
        self._lock = threading.Lock()

    def ensure_store_async(self) -> None:
        if client is None:
            return
        current_pid = os.getpid()
        with self._lock:
            # Gunicorn --preload forks after import; background threads from the master PID do not survive fork.
            if self._worker_pid != current_pid:
                self._worker_pid = current_pid
                self.indexing = False
                self.bootstrap_ready = False
            if self.indexing or self.bootstrap_ready:
                return
            self.indexing = True
            self.bootstrap_step = "starting"
        threading.Thread(target=self._bootstrap_store_worker, daemon=True).start()

    def _index_single_file(self, path: str, display_name: str) -> None:
        if client is None or not self.store_name:
            return
        op = client.file_search_stores.upload_to_file_search_store(
            file=path,
            file_search_store_name=self.store_name,
            config={"display_name": display_name},
        )
        deadline = time.time() + 180
        while not op.done and time.time() < deadline:
            time.sleep(3)
            op = client.operations.get(op)
        if op.done:
            self.indexed_docs.add(display_name)
            print(f"[PlantRAG] Indexed {display_name}")

    def _bootstrap_store_worker(self) -> None:
        try:
            if client is None:
                return

            if not self.store_name:
                self.bootstrap_step = "listing_stores"
                for store in client.file_search_stores.list():
                    if getattr(store, "display_name", None) == STORE_DISPLAY_NAME:
                        self.store_name = store.name
                        break

            if not self.store_name:
                self.bootstrap_step = "creating_store"
                try:
                    created = client.file_search_stores.create(
                        config={
                            "display_name": STORE_DISPLAY_NAME,
                            "embedding_model": "models/gemini-embedding-2",
                        }
                    )
                except Exception:
                    created = client.file_search_stores.create(
                        config={"display_name": STORE_DISPLAY_NAME}
                    )
                self.store_name = created.name
                print(f"[PlantRAG] Created FileSearchStore: {self.store_name}", flush=True)

            self.bootstrap_step = "listing_documents"
            existing: set[str] = set()
            try:
                for doc in client.file_search_stores.documents.list(parent=self.store_name):
                    dname = getattr(doc, "display_name", None)
                    if dname:
                        existing.add(dname)
            except Exception as list_err:
                print(f"[PlantRAG] Warning listing store docs: {list_err}")

            self.indexed_docs = set(existing)
            print(f"[PlantRAG] Store {self.store_name} ready with {len(existing)} existing docs.")

            # Local PDFs in guides/ are optional; the folder is git-ignored.
            for folder_name in ("guides",):
                folder = os.path.join(self.base_dir, folder_name)
                if not os.path.isdir(folder):
                    continue
                for fname in sorted(os.listdir(folder)):
                    if not fname.lower().endswith(".pdf") or fname in self.indexed_docs:
                        continue
                    fpath = os.path.join(folder, fname)
                    try:
                        self.bootstrap_step = f"indexing:{fname}"
                        self._index_single_file(fpath, fname)
                    except Exception as err:
                        print(f"[PlantRAG] Failed local index {fname}: {err}", flush=True)

            # Fetch missing DOA PDFs one at a time via /tmp to stay inside Render's free-tier disk.
            for fname, url in DOA_SAYUR_PDF_URLS:
                if fname in self.indexed_docs:
                    continue
                tmp_path = os.path.join(tempfile.gettempdir(), f"doa_{fname}")
                try:
                    self.bootstrap_step = f"downloading:{fname}"
                    _download_temp_pdf(url, tmp_path)
                    if os.path.exists(tmp_path) and os.path.getsize(tmp_path) > 1024:
                        self.bootstrap_step = f"indexing:{fname}"
                        self._index_single_file(tmp_path, fname)
                except Exception as err:
                    print(f"[PlantRAG] Skipped remote DOA PDF {fname}: {err}", flush=True)
                finally:
                    try:
                        if os.path.exists(tmp_path):
                            os.remove(tmp_path)
                    except OSError:
                        pass

            self.bootstrap_ready = True
            self.bootstrap_step = "ready"
            print(f"[PlantRAG] Bootstrap complete: {len(self.indexed_docs)} docs in {self.store_name}", flush=True)
        except Exception as exc:
            self.bootstrap_error = str(exc)
            self.bootstrap_step = "error"
            print(f"[PlantRAG] Bootstrap error: {exc}", flush=True)
        finally:
            with self._lock:
                self.indexing = False

    def _ordered_models(self) -> list[str]:
        now = time.time()
        ready = [m for m in MODEL_CANDIDATES if self._cooldown_until.get(m, 0) <= now]
        cooling = [m for m in MODEL_CANDIDATES if self._cooldown_until.get(m, 0) > now]
        return ready + cooling

    def _mark_cooldown(self, model_id: str, error: Exception) -> None:
        duration = RETIRED_COOLDOWN_SECONDS if _is_retired(error) else MODEL_COOLDOWN_SECONDS
        self._cooldown_until[model_id] = time.time() + duration

    def _build_contents(self, user_msg: str, crop_context: str | None, history: list | None) -> list:
        contents = []
        for turn in (history or [])[-MAX_HISTORY_TURNS:]:
            text = str(turn.get("text", "")).strip()
            if not text:
                continue
            role = "model" if turn.get("role") in ("bot", "model", "assistant") else "user"
            contents.append(types.Content(role=role, parts=[types.Part.from_text(text=text)]))

        message = user_msg
        if crop_context:
            message = f"[USER CROP DATA]\n{crop_context}\n\n[QUESTION]\n{user_msg}"
        contents.append(types.Content(role="user", parts=[types.Part.from_text(text=message)]))
        return contents

    def _config(self, use_thinking: bool = True, use_rag: bool = True) -> types.GenerateContentConfig:
        kwargs: dict = {
            "system_instruction": PLANT_PROMPT,
            "temperature": 0.4,
        }
        if use_rag and self.store_name and len(self.indexed_docs) > 0:
            kwargs["tools"] = [
                types.Tool(
                    file_search=types.FileSearch(
                        file_search_store_names=[self.store_name]
                    )
                )
            ]
        try:
            kwargs["http_options"] = types.HttpOptions(
                timeout=CHAT_TIMEOUT_MS,
                retry_options=types.HttpRetryOptions(attempts=1),
            )
        except Exception:
            pass
        if use_thinking and THINKING_LEVEL:
            try:
                kwargs["thinking_config"] = types.ThinkingConfig(
                    thinking_level=THINKING_LEVEL
                )
            except Exception:
                pass
        return types.GenerateContentConfig(**kwargs)

    def chat(self, user_msg: str, crop_context: str | None = None, history: list | None = None) -> str:
        if client is None:
            raise RuntimeError("GEMINI_API_KEY is not configured on the server.")
        self.ensure_store_async()
        contents = self._build_contents(user_msg, crop_context, history)
        rag_ready = bool(self.store_name and len(self.indexed_docs) > 0)
        attempts = [(True, rag_ready), (False, False)]
        last_error = None

        for model_id in self._ordered_models():
            for use_thinking, use_rag in attempts:
                try:
                    response = client.models.generate_content(
                        model=model_id,
                        contents=contents,
                        config=self._config(use_thinking=use_thinking, use_rag=use_rag),
                    )
                    text = (response.text or "").strip()
                    if text:
                        self.last_model_used = model_id
                        return text
                    break
                except Exception as e:
                    last_error = e
                    if (use_thinking or use_rag) and _is_thinking_or_tool_unsupported(e):
                        continue
                    if _is_retryable(e):
                        self._mark_cooldown(model_id, e)
                        break
                    raise
        raise RuntimeError(f"No available Gemini model. Last error: {last_error}")

    def chat_stream(self, user_msg: str, crop_context: str | None = None, history: list | None = None):
        if client is None:
            raise RuntimeError("GEMINI_API_KEY is not configured on the server.")
        self.ensure_store_async()
        contents = self._build_contents(user_msg, crop_context, history)
        rag_ready = bool(self.store_name and len(self.indexed_docs) > 0)
        attempts = [(True, rag_ready), (False, False)]
        last_error = None

        for model_id in self._ordered_models():
            for use_thinking, use_rag in attempts:
                started = False
                try:
                    stream = client.models.generate_content_stream(
                        model=model_id,
                        contents=contents,
                        config=self._config(use_thinking=use_thinking, use_rag=use_rag),
                    )
                    for chunk in stream:
                        text = chunk.text or ""
                        if text:
                            if not started:
                                self.last_model_used = model_id
                            started = True
                            yield text
                    if started:
                        return
                    break
                except Exception as e:
                    last_error = e
                    if started:
                        raise
                    if (use_thinking or use_rag) and _is_thinking_or_tool_unsupported(e):
                        continue
                    if _is_retryable(e):
                        self._mark_cooldown(model_id, e)
                        break
                    raise
        raise RuntimeError(f"No available Gemini model. Last error: {last_error}")


plant_expert = PlantRagExpertBrain()

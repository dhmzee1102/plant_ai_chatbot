# AI-Man: Plant & Crop Care Assistant

A public, bilingual (**English & Bahasa Melayu**) agronomy chatbot grounded strictly on official **Jabatan Pertanian Malaysia** (*Pakej Teknologi Sayur-Sayuran*) guides.

**Live App:** [https://cropchatbot.netlify.app/](https://cropchatbot.netlify.app/)

---

## Official Knowledge Source

All crop answers are retrieved via **Gemini File Search (RAG)** from the official **Jabatan Pertanian Malaysia — Pakej Teknologi Tanaman** publications:
- **Portal:** [Jabatan Pertanian Malaysia — Pakej Teknologi Tanaman](https://www.doa.gov.my/index.php/pages/view/972?mid=48)

### Covered Vegetables (*Sayur-Sayuran*)
- **Chili** (*Cili* & Fertigation SOPs)
- **Tomato**
- **Cucumber** (*Timun*)
- **Hydroponic Japanese Cucumber** (*Timun Jepun Hidroponik*)
- **Okra** (*Bendi*)
- **Long Bean** (*Kacang Panjang*)
- **French Bean** (*Kacang Buncis*)
- **Kangkung**
- **Cabbage** (*Kubis*)
- **Mustard Greens** (*Sawi*)
- **Pumpkin** (*Labu Manis*)
- **Angled Luffa** (*Petola Segi*)

> **Strict Grounding:** AI-Man only answers using information from these Jabatan Pertanian Malaysia guides. If a crop or question is not covered, it will tell you honestly instead of guessing.

---

## Key Features

- **Zero-Cold-Start Streaming**: Powered by Netlify Edge Functions (`/api/ask/stream`) streaming responses directly from Gemini `FileSearchStore`.
- **Bilingual Interface (`EN | BM`)**: Switch the entire UI between English and Bahasa Melayu, and ask questions in either language.
- **Covered Crop Chips**: Quick-start chips on the welcome screen let visitors immediately see supported vegetables and prefill questions.
- **Light & Dark Themes**: Accessible, high-contrast Light and Dark modes with local `localStorage` persistence for chat history and preferences.

---

## Tech Stack

- **Frontend**: React, TypeScript, Vite (`src/`)
- **Edge API**: Netlify Edge Functions (`netlify/edge-functions/`) calling Gemini `v1beta` `streamGenerateContent` + `fileSearch`
- **Backup Python Server**: Flask + Gunicorn (`server/`) for local testing or standalone Python hosting

---

## Local Development

```bash
npm install
npm run dev
```

### Build for Production

```bash
npm run build
```

### Environment Variables (Netlify)

Set these in **Netlify → Project configuration → Environment variables** (scoped to Functions & Edge Functions):

- `GEMINI_API_KEY` — Your Google Gemini API key
- `FILE_SEARCH_STORE_NAME` *(optional)* — Defaults to the pre-indexed Jabatan Pertanian `FileSearchStore`

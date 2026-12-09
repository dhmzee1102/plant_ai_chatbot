# AI-Man: Plant & Crop Care Assistant

Public agronomy and plant-care web chatbot built with React, TypeScript, and Vite, grounded on Department of Agriculture (DOA) Malaysia *Pakej Teknologi Sayur-Sayuran* and Chili Fertigation guides via Gemini File Search RAG.

## Features

- **Multi-Crop DOA RAG**: Retrieves crop-specific guidelines (chili, tomato, cucumber, cabbage, water spinach, long beans, pumpkin, hydroponic Japanese cucumber, angled luffa, and general plant care) in English and Bahasa Melayu.
- **Real-Time SSE Streaming**: Streams responses word by word with cold-start wake-up handling and offline agronomy fallback.
- **Conversational Workspace**: Collapsible thread history (`localStorage`), topic prefills, Light and Dark themes, keyboard navigation, and mobile drawer reflow.

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
```

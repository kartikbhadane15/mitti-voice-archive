# Mitti (माती) — Voice-First Archive for Local Languages & Cultural Pride

**Theme:** Inclusive Education  
**Flagship Pilot:** Ahirani (Khandesh, Maharashtra) — Language-agnostic engine for any local language.

## Quick Start (Docker Compose — Required for Evaluation)
Runs cleanly with **zero API keys** and **no `.env` file** required:

```bash
docker compose up --build
```

Then open **http://localhost:3000/**.

## Local Development (React + Vite)
```bash
npm install
npm run dev
```
Open **http://localhost:3000/**.

## Environment Variables
See `.env.example`. All core features (voice recording via `MediaRecorder`, live speech capture via Web Speech API, `1.0x`/`0.75x` playback, offline fuzzy phonetic scoring, and WhatsApp Cultural Voice Card sharing) work **100% locally without any API keys**.

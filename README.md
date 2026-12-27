# Vaani AI — Find Your Voice. Express Your Best.

Vaani AI is a modern, voice-first communication coaching platform built to help learners improve **English fluency (Hinglish → Fluent English)** and **structured public speaking** with honest, actionable feedback.

## Highlights

- **Home Dashboard**: Daily goal progress, learning streak, featured 5-minute challenge, three core practice modes, recent activity, and overall progress snapshot.
- **Mode 1 — From Hinglish to Fluent English**: Speak or type in Hindi, English, or Hinglish and receive meaning-preserving natural English corrections, grammar explanations, alternative expressions, and on-demand voice playback.
- **Mode 2 — Public Speaking Coach**: Beginner / Intermediate / Advanced prompts and reading passages with audio recording, playback, honest separation between **Transcript-Based Feedback** and **Audio-Based Delivery (WPM & pauses)**—never inventing pronunciation scores from text.
- **Mode 3 — Daily 5-Minute Challenge**: Guided 4-stage sprint (`1m Understand → 2m Speak → 1m Feedback → 1m Retry`) with predefined topics to conserve API credits.
- **My Progress**: Total sessions, speaking minutes, average score, streak, weekly Recharts chart, recurring mistakes tracker, saved vocabulary, and personalised *"Things you should improve next"* drills.
- **Sarvam AI Backend Architecture**: Server-side FastAPI integration prepared for **Saaras v4 (STT)**, **Sarvam LLM (`sarvam-105b`)**, and **Bulbul v4 Flash (TTS)** with in-memory credit-saving caching and strictly isolated **Demo Mode**.

## Folder Structure

```text
vaani-ai/
├── frontend/                  # React + TypeScript + Tailwind CSS + Vite
│   ├── src/
│   │   ├── components/        # Layout, reusable UI primitives, VoiceRecorderCard
│   │   ├── data/              # Predefined topics, 5-min challenges, Demo Mode fixtures
│   │   ├── hooks/             # useVoiceRecorder, useAppState
│   │   ├── lib/               # API client, audio codec helper, Web Audio analysis, cache
│   │   ├── pages/             # Home, Fluent English, Public Speaking, Daily Challenge, Progress
│   │   └── types/             # Shared TypeScript interfaces
│   └── .env.example
├── backend/                   # Python FastAPI backend
│   ├── app/
│   │   ├── config.py          # Environment-driven Sarvam & Supabase config
│   │   ├── schemas.py         # Pydantic request/response contracts
│   │   ├── prompts/           # Concise, credit-efficient coaching prompts
│   │   └── services/          # sarvam_stt.py, sarvam_llm.py, sarvam_tts.py, demo_service.py, cache.py
│   ├── main.py                # FastAPI routes & CORS
│   ├── requirements.txt
│   └── .env.example
└── supabase/
    └── schema.sql             # Supabase PostgreSQL schema with RLS policies
```

## Running Locally

### 1. Start the Backend (FastAPI)

```powershell
cd backend
copy .env.example .env
# Optional: Add SARVAM_API_KEY inside .env to switch from Demo Mode to live Sarvam AI
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend health check: `http://localhost:8000/api/health`

### 2. Start the Frontend (React + Vite)

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

> **Windows PowerShell tip**: If scripts are blocked for `npm`, run `npm.cmd install` and `npm.cmd run dev`.

## Integrations Requiring API Credentials

| Integration | Env Variable(s) | Where | Notes |
| --- | --- | --- | --- |
| **Sarvam Saaras v4 (STT)** | `SARVAM_API_KEY` | `backend/.env` | Enables live voice-to-text in Hinglish/Hindi/English |
| **Sarvam LLM** | `SARVAM_API_KEY`, `SARVAM_LLM_MODEL` | `backend/.env` | Enables real sentence correction & speaking evaluation |
| **Sarvam Bulbul v4 Flash (TTS)** | `SARVAM_API_KEY`, `SARVAM_TTS_SPEAKER` | `backend/.env` | On-demand natural Indian-English voice playback |
| **Supabase (optional)** | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | `backend/.env` & `frontend/.env` | Apply `supabase/schema.sql` to persist user progress across devices |

Without `SARVAM_API_KEY`, the entire app remains interactive in **Demo Mode** and explicitly labels sample responses so they are never misrepresented as Sarvam AI outputs.

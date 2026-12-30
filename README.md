# Inclivo – Accessibility Without Boundaries

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Frontend](https://img.shields.io/badge/Frontend-React%2019%20%7C%20Vite%20%7C%20Tailwind%20v4-61DAFB)](frontend/)
[![Backend](https://img.shields.io/badge/Backend-FastAPI%20%7C%20Python%203.11-009688)](backend/)
[![Database](https://img.shields.io/badge/Database-Supabase-3ECF8E)](https://supabase.com)
[![WCAG 2.1 AA](https://img.shields.io/badge/Accessibility-WCAG%202.1%20AA-success)](#-accessibility-commitments)

Inclivo is a unified, AI-powered accessibility companion built to help people with disabilities discover accessible places, communicate more easily, access essential services, and navigate everyday life independently.

> ⚡ **Built from scratch in a 48-hour hackathon by a team of 2.**

**Live demo:** [inclivo.vercel.app](https://inclivo.vercel.app) | **Demo video:** [Google Drive Demo Video](https://drive.google.com/file/d/1ZawvPz5Ohu_GyG_A3_ubkHBRCfxI8aEG/view?usp=drive_link)

---

## ❓ Problem

- People with disabilities struggle to find reliable accessibility information (ramps, washrooms, parking).
- Blind and deaf users lack simple, affordable assistive tools in local languages.
- Government schemes are hard to find and understand.

## 💡 Solution

One platform, many tools: accessible by design, multilingual, and AI-powered.

---

## 🚀 Features

### Six Core Tools

1. **Accessible Place Finder (`/places`):** Map of wheelchair-friendly places with ramps, elevators, accessible parking, transparent accessibility score (0–100), crowd verification, wrong-data reporting, and Simple words explanations.
2. **Accessible Washroom Finder (`/washrooms`):** Accessible washrooms with cleanliness ratings, crowd verification badges, wrong-data reporting, and distance sorting.
3. **AI Assistant for Blind Users (`/assistant`):** Voice input, image description (`/describe-image`), OCR text reader (`/ocr`), and voice navigation commands (`Alt+V`) across 7 languages with spoken `speechSynthesis` feedback, button fallbacks, and SOS confirmation guard.
4. **Live Captions for Deaf Users (`/captions`):** Real-time speech-to-text in 7 languages with browser-support detection, clear unsupported-language alerts, adjustable text size, and `.txt` transcript download.
5. **Government Schemes Finder (`/schemes`):** Directory of welfare schemes, eligibility checker (`/match`), cached **Simple words** AI toggle (`/simplify`), and official apply links always visible below the text.
6. **SOS, Passport & Community Tools (`/report`, `/passport`, `/settings`, SOS):** Community barrier reporting with photo upload and 1-vote-per-user upvoting, 4-step Accessibility Passport onboarding with auto-applied display/caption preferences and delete controls, saved emergency contacts, plus a floating 2-second hold SOS button with a 5-second cancel window that shares a live Google Maps link via WhatsApp and SMS.

### Platform Capabilities

- **Multilingual Support (7 Languages):** English (`en`), Hindi (हिन्दी), Telugu (తెలుగు), Tamil (தமிழ்), Kannada (ಕನ್ನಡ), Marathi (मराठी), and Bengali (বাংলা).
- **Sensory-Friendly Mode:** Instant toggling for High Contrast (black/yellow), Large Text (125%) / Extra Large Text, Reduced Motion, Dyslexia-friendly font, and Dark mode.
- **Installable Offline PWA:** Web manifest (`standalone`), `192×192`, `512×512`, and `maskable` icons, in-app install prompt, service worker app-shell & network-first catalog caching (`/api/places`, `/api/washrooms`, `/api/schemes`), offline banner, internet-required notices on AI tools, and `"New version available"` refresh prompt.
- **Offline Fallback Data:** Pre-bundled mock datasets keep places, washrooms, schemes, and reports functional even when the backend is unreachable.

### Implementation Status

| Feature | Status | Endpoint / Layer |
| --- | --- | --- |
| Place Finder & Crowd Verification | Implemented | `GET /api/places`, `/api/places/{id}`, `POST /verify`, `/report-wrong-data` |
| Washroom Finder & Verification | Implemented | `GET /api/washrooms`, `POST /verify`, `/report-wrong-data` |
| Blind Assistant & Voice Navigation | Implemented | `POST /api/assistant/chat`, `/describe-image`, `/ocr` + Web Speech (`Alt+V`) |
| Live Captions | Implemented | Browser Web Speech API (7 languages + support check) + `.txt` export |
| Multilingual | Implemented | `i18next` (`en`, `hi`, `te`, `ta`, `kn`, `mr`, `bn`) |
| Schemes Finder & Simple Words | Implemented | `GET /api/schemes`, `POST /api/schemes/match`, `POST /api/simplify` |
| Community Reporting | Implemented | `GET/POST /api/reports`, `POST /api/reports/{id}/upvote` (1-vote/user) |
| Accessibility Passport & Settings | Implemented | `GET/PUT/DELETE /api/passport`, `GET/POST/DELETE /api/contacts` |
| SOS | Implemented | `POST /api/sos` + SMS & WhatsApp direct share |
| Sensory Mode | Implemented | `dark`, `high-contrast`, `large-text`, `reduce-motion`, `dyslexia` |
| Installable Offline PWA | Implemented | `manifest.webmanifest`, `sw.js`, `OfflineBanner`, `SwUpdateBanner`, `InstallAppButton` |

---

## 📸 Screenshots

| Tool | Screenshot |
| --- | --- |
| **Accessible Place Finder** | ![Accessible Place Finder showing Hyderabad OpenStreetMap, 42 accessible places, Charminar score card, and verification badge](docs/screenshots/place-finder.png) |
| **Accessible Washroom Finder** | ![Accessible Washroom Finder showing map markers, verification filters, Rajiv Gandhi International Airport restroom card, and crowd verification buttons](docs/screenshots/washroom-finder.png) |
| **AI Assistant for Blind Users** | ![AI Assistant screen with voice microphone button, Describe Surroundings, Read Text OCR cards, and suggested prompts](docs/screenshots/ai-assistant.png) |
| **Live Captions for Deaf Users** | ![Live Captions theater view with speech language selector, Start Captions control, text size options, and transcript export](docs/screenshots/live-captions.png) |
| **Government Schemes Finder** | ![Government Schemes Finder showing search, disability and state filters, and welfare scheme cards such as ADIP, Aasara Pension, and UDID](docs/screenshots/schemes-finder.png) |
| **Community Reporting & SOS** | ![Community Accessibility Reporting form with issue category selector, obstacle description, photo attachment, GPS coordinates, and floating SOS button](docs/screenshots/community-report.png) |

---

## 🛠️ Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite, TypeScript, Tailwind CSS v4, Lucide React |
| **Backend** | Python 3.11+, FastAPI, Uvicorn, SlowAPI rate limiter |
| **Database / Auth / Storage** | Supabase (PostgreSQL, Row Level Security, Storage, OTP Auth) |
| **AI** | Google Gemini API (`google-genai` SDK) |
| **Maps** | Leaflet + OpenStreetMap |
| **Voice** | Web Speech API (`SpeechRecognition` & `SpeechSynthesis`) |
| **i18n** | `i18next`, `react-i18next` |
| **Hosting** | Vercel (frontend), Render (backend) |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    Browser["Browser (React 19 + Vite + Leaflet + Web Speech API)"]
    FastAPI["FastAPI Backend (Python 3.11+ REST API)"]
    Supabase["Supabase (PostgreSQL + RLS + OTP Auth + Storage)"]
    Gemini["Google Gemini API (Chat, Vision, OCR, Simplify)"]

    Browser -->|"HTTPS REST + Bearer JWT"| FastAPI
    Browser -->|"OTP Auth Session"| Supabase
    FastAPI -->|"SQL Queries + Photo Uploads"| Supabase
    FastAPI -->|"AI Prompts + Images"| Gemini
```

---

## 📁 Project Structure

```mermaid
flowchart TD
    root["📦 Inclivo/"]

    root --> frontend["💻 frontend/ (React 19 + Vite)"]
    root --> backend["⚙️ backend/ (FastAPI + Python 3.11)"]
    root --> docs["📄 docs/ (Specs & PRDs)"]

    frontend --> fe_src["src/"]
    fe_src --> fe_pages["pages/ <br>• Places & Washrooms <br>• Assistant & Captions <br>• Schemes, Report, Passport"]
    fe_src --> fe_comp["components/ <br>• MapView (Leaflet OSM) <br>• SOSButton & SensoryDrawer <br>• TopBar, Sidebar, BottomNav"]
    fe_src --> fe_hooks["hooks/ <br>• useGeolocation <br>• useSensoryMode <br>• useSpeechRecognition"]
    fe_src --> fe_i18n["i18n/ <br>• en, hi, te, ta"]
    fe_src --> fe_lib["lib/ <br>• api.ts (REST client) <br>• supabase.ts"]
    fe_src --> fe_mocks["mocks/ <br>• Offline JSON Fallbacks"]

    backend --> be_app["app/"]
    be_app --> be_routers["routers/ <br>• places, washrooms <br>• schemes, assistant <br>• reports, passport, sos"]
    be_app --> be_services["services/ <br>• gemini.py (AI & Vision) <br>• scoring.py (Access score) <br>• schemes.py, reports.py"]
    be_app --> be_core["core/ <br>• auth.py, uploads.py <br>• supabase.py, limiter.py"]
    be_app --> be_schemas["schemas/ <br>• Pydantic models"]

    backend --> be_data["data/ <br>• Hyderabad seed JSONs"]
    backend --> be_sql["schema.sql <br>• Supabase schema & RLS"]

    docs --> docs_prds["• FRONTEND_PRD.md <br>• BACKEND_PRD.md <br>• TEST_CASES.md <br>• TEAM_CONTRIBUTIONS.md"]
```

---

## 🏁 Getting Started

### Prerequisites

- Node.js 20+ and Python 3.11+
- A Supabase project and a Google AI Studio Gemini API key
- Google Chrome or Microsoft Edge (recommended for Web Speech API)

### 1. Clone

```bash
git clone https://github.com/amansheikh-techie/Inclivo.git
cd Inclivo
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv
# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# Windows (CMD):
.venv\Scripts\activate.bat
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
# macOS/Linux:
cp .env.example .env
# Windows (PowerShell):
Copy-Item .env.example .env
```

Fill in `backend/.env` using [`backend/.env.example`](backend/.env.example) (for example `GEMINI_MODEL=gemini-3.5-flash-lite` and `CLIENT_ORIGINS=http://localhost:5173`).

Execute the schema and seed initial Hyderabad data:

1. Run `backend/schema.sql` inside your **Supabase SQL Editor**.
2. Seed initial places, washrooms, and schemes:

```bash
python -m scripts.seed
```

Start the FastAPI backend:

```bash
uvicorn app.main:app --reload --port 8000
```

Health check: `http://localhost:8000/api/health` · API docs: `http://localhost:8000/docs`

### 3. Frontend Setup

Open a second terminal from the repository root (`Inclivo/`):

```bash
cd frontend
npm install
# macOS/Linux:
cp .env.example .env
# Windows (PowerShell):
Copy-Item .env.example .env
```

Fill in `frontend/.env` using [`frontend/.env.example`](frontend/.env.example).

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### Environment Variables

All variable names match [`backend/.env.example`](backend/.env.example) and [`frontend/.env.example`](frontend/.env.example). Never commit real `.env` files or secret keys.

| Variable | File | Meaning |
| --- | --- | --- |
| `SUPABASE_URL` | `backend/.env` | Your Supabase project URL |
| `SUPABASE_SERVICE_KEY` | `backend/.env` | Supabase service-role key for server-side database and storage access |
| `GEMINI_API_KEY` | `backend/.env` | Google AI Studio API key for Gemini chat, vision, OCR, and simplification |
| `GEMINI_MODEL` | `backend/.env` | Gemini model ID used by the backend (for example `gemini-3.5-flash-lite`) |
| `CLIENT_ORIGINS` | `backend/.env` | Comma-separated list of allowed frontend CORS origins (default `http://localhost:5173`) |
| `VITE_API_URL` | `frontend/.env` | Base URL of the FastAPI backend (default `http://localhost:8000`) |
| `VITE_SUPABASE_URL` | `frontend/.env` | Your Supabase project URL for browser OTP authentication |
| `VITE_SUPABASE_ANON_KEY` | `frontend/.env` | Public Supabase anonymous key for browser OTP authentication |

---

## 🔌 API Overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Backend health check |
| `GET` | `/api/places` | Accessible places with accessibility score |
| `GET` | `/api/places/{place_id}` | Place details by ID |
| `GET` | `/api/washrooms` | Accessible washrooms |
| `GET` | `/api/schemes` | Government schemes directory |
| `POST` | `/api/schemes/match` | Interactive eligibility checker |
| `POST` | `/api/assistant/chat` | AI accessibility chat |
| `POST` | `/api/assistant/describe-image` | Scene analysis from photo upload |
| `POST` | `/api/assistant/ocr` | Read text and summarize from image |
| `POST` | `/api/assistant/simplify` | Plain-language scheme explanation |
| `GET` | `/api/reports` | Community barrier reports |
| `POST` | `/api/reports` | Create community report with photo |
| `POST` | `/api/reports/{id}/upvote` | Upvote an issue (1 vote per user) |
| `GET` | `/api/passport` | Retrieve user accessibility passport |
| `PUT` | `/api/passport` | Save user mobility and sensory preferences |
| `GET` | `/api/contacts` | List emergency SOS contacts |
| `POST` | `/api/contacts` | Add emergency SOS contact |
| `DELETE` | `/api/contacts/{id}` | Delete emergency SOS contact |
| `POST` | `/api/sos` | Emergency alert logging and contacts retrieval |

Full details: [`docs/BACKEND_PRD.md`](docs/BACKEND_PRD.md) and [`docs/FRONTEND_PRD.md`](docs/FRONTEND_PRD.md).

---

## ♿ Accessibility Commitments

- WCAG 2.1 AA target, keyboard navigation, screen-reader support.
- Status and alerts are never conveyed by colour alone.
- High-contrast, large-text (125%), and reduced-motion support.
- Skip-to-content bypass link (`#main-content`) and semantic landmarks.

---

## 🔒 Privacy

- Assistant images and audio are processed in memory and never permanently stored.
- SOS location is logged only when the user deliberately triggers SOS.
- Third-party API keys remain strictly on the backend.

---

## 👏 Credits & Inspiration

- Ideas only (no code copied) from public projects: AccessiPath, WC Finder, VisionMate, Caption.Ninja.
- Map data © OpenStreetMap contributors.

---

## ⚠️ Limitations

- Demo data covers selected Hyderabad locations only.
- Scheme information must be verified on official government websites.
- Live captions depend on browser speech recognition support and microphone accuracy.
- AI output may contain errors.

---

## 🗺️ Roadmap

- [ ] Crowd-verified accessibility ratings and photo submissions.
- [ ] Indoor navigation for large transit hubs and venues.
- [ ] Additional Indian languages (Kannada, Marathi, Bengali).
- [ ] Offline service worker caching for complete PWA installation.

---

## 👥 Team

<!-- markdownlint-disable MD033 -->
| Avatar | Member | Role | GitHub |
| :---: | :--- | :--- | :--- |
| <img src="https://github.com/amansheikh-techie.png" width="64" height="64" alt="sk.Aman" style="border-radius: 50%;" /> | **sk.Aman** | Backend, AI Services & Documentation | [@amansheikh-techie](https://github.com/amansheikh-techie) |
| <img src="https://github.com/sanjaymudhiraj45-lab.png" width="64" height="64" alt="Sanjay" style="border-radius: 50%;" /> | **Sanjay** | Frontend & UX Architecture | [@sanjaymudhiraj45-lab](https://github.com/sanjaymudhiraj45-lab) |
<!-- markdownlint-enable MD033 -->

---

## 📄 Licence

This project is licensed under the MIT License. See the [`LICENSE`](LICENSE) file for details.

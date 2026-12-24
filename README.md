# ContractLens

**AI-powered plain-English contract risk & clause intelligence for students, freelancers, and everyday signers.**

> **Live Demo:** `https://contractlens-demo.vercel.app` *(replace with your deployed Vercel URL)*  
> **Backend API:** `https://contractlens-api.onrender.com` *(replace with your deployed Render URL)*

---

## Overview: Problem & Solution

### The Problem
Students, first-time job seekers, freelancers, and renters routinely sign offer letters, independent contractor agreements, and residential leases without noticing one-sided clauses hidden in legal jargon—such as multi-year service bonds with steep penalties, unpaid overtime mandates, 18-month non-competes, uncapped revision loops, broad personal-time IP assignment, automatic lease renewals, or opaque security-deposit deduction traps.

### The ContractLens Solution
ContractLens transforms dense PDF, TXT, or pasted contracts into clear, structured, verifiable intelligence:
- **Zero-Hallucination Citation Grounding:** Every extracted key fact and red flag links to a verbatim quote checked directly against the source document text. Absent details are explicitly reported as `"Not stated in contract"`.
- **Plain-English Risk Breakdown:** Each flagged clause explains what it means for the signer in everyday terms, provides a practical negotiation question, and drafts a balanced counter-clause rewrite.
- **Interactive Split-Screen Audit:** Clicking any red flag, key fact, or indexed citation scrolls directly to and highlights the matching passage in the source document viewer.
- **Negotiation & Export Ready:** Generate a polite negotiation email from selected issues, download a formatted Markdown report, or print/save a clean PDF using `window.print()`.

> **Disclaimer:** *AI-generated analysis for informational purposes only — not legal advice.*

---

## Core Features

- **Multi-Format Input:** Upload text-based `.pdf` or `.txt` files (with configurable size limits, MIME/extension checks, PDF magic-byte verification, and automatic temp-file cleanup) or paste raw contract text.
- **One-Click Fictional Demo Contracts:** Test immediately without uploading a file using three realistic fictional examples clearly labeled as illustrative samples:
  1. *Fresher Software Engineer Offer Letter* (2-year service bond, pan-India non-compete, unpaid overtime, personal-device IP assignment)
  2. *Freelance Web Development Agreement* (uncapped revisions, broad background IP assignment, Net-60 subjective sign-off, zero kill fee)
  3. *Residential Rental Agreement* (10% annual escalation, auto-renewal lock-in, 6-month deposit deduction trap, unannounced landlord entry)
- **Structured Risk Dashboard:**
  - Animated `0–100` Risk Score Gauge and color-coded Verdict Badge (`Safe to Sign`, `Review Carefully`, `High Risk — Negotiate First`)
  - 4-bullet Plain-English Executive Summary
  - **Red Flags** filterable by `High`, `Medium`, and `Low` severity with one-click safer rewrite copying
  - **Key Facts** covering parties, role/scope, duration, compensation/rent, notice period, termination rules, bond/penalty, and IP/confidentiality (with *Copy All*)
  - **Missing Protections** checklist with explicit guidance that omitted clauses do not imply legal mandates
  - **Sources & Citations** numbered audit trail showing verbatim verification status
- **Negotiation Email Generator:** Automatically composes a constructive email incorporating selected red flags, questions, and safer counter-clauses.
- **Benchmark / Model Notes (Compare Mode):** Side-by-side workspace to paste external AI outputs and compare citation count, extracted key-fact count, and response timing without making unverified accuracy claims.
- **Firebase-Backed History:** Persistent list of past analyses stored via Firebase Admin SDK in Firestore, with open/delete actions and graceful degraded UI when Firebase is not configured.
- **Light & Dark Themes:** Linear/Notion-inspired responsive design using Inter typography.

---

## Screenshots & Demo Media

| View | Placeholder |
| --- | --- |
| Upload Workspace & Demo Strip | `![Upload Workspace Placeholder](docs/screenshots/workspace-placeholder.png)` |
| Split-Screen Risk Dashboard | `![Split-Screen Dashboard Placeholder](docs/screenshots/dashboard-placeholder.png)` |
| Highlighted Verbatim Citation Flow (GIF) | `![Citation Highlight Walkthrough](docs/screenshots/citation-highlight-placeholder.gif)` |
| Benchmark / Compare Mode & History | `![Compare & History Placeholder](docs/screenshots/compare-history-placeholder.png)` |

---

## System Architecture

```mermaid
flowchart LR
    U["User Browser (React 19 + Vite + Tailwind)"] -->|HTTPS REST / Multipart Upload| API["Express API Server (Render)"]
    API -->|Parse .pdf / .txt & Clean Temp File| PARSER["File Parser (pdfjs-dist + Multer)"]
    PARSER -->|Validated Contract Text| GEMINI["Google Gemini API (@google/genai)"]
    GEMINI -->|Structured JSON Schema Output| VERIFIER["Zod Schema & Verbatim Citation Verifier"]
    VERIFIER -->|Verified Analysis JSON| API
    API -->|Admin SDK Read / Write / Delete| FIRESTORE[("Firebase Firestore (contract_analyses)")]
    API -->|Analysis JSON & History Records| U
```

---

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, Lucide React, Framer Motion
- **Backend:** Node.js (`>=20`), Express 4, Helmet, CORS, Multer v2, `pdfjs-dist`, Zod
- **AI Engine:** Google Gemini (`@google/genai`) with `responseSchema` structured JSON output
- **Persistence:** Firebase Admin SDK (`firebase-admin`) + Cloud Firestore

---

## Local Setup Instructions

### Prerequisites
- **Node.js** `v20+` (tested on `v24.14.1`) and **npm**
- A **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)
- *(Optional)* A **Firebase project** with Firestore enabled and a Service Account private key for persistent History

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/Sejalsoni30/ContractLens.git
cd ContractLens

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

Copy the templates and populate your credentials:

```bash
# Backend environment (from repository root)
cp backend/.env.example backend/.env

# Frontend environment
cp frontend/.env.example frontend/.env
```

Edit `backend/.env` with your `GEMINI_API_KEY` (and optional Firebase Admin credentials). Ensure `frontend/.env` points to `VITE_API_BASE_URL=http://localhost:5000`.

### 3. Run Locally

Open two terminal windows:

```bash
# Terminal 1 — Start Express backend API (port 5000)
cd backend
npm run dev
```

```bash
# Terminal 2 — Start Vite React frontend (port 5173)
cd frontend
npm run dev
```

Visit `http://localhost:5173` in your browser.

### 4. Run Tests & Production Build Check

```bash
# Backend unit & HTTP API verification tests
cd backend
npm test

# Frontend production bundle check
cd ../frontend
npm run build
```

---

## Environment Variables Reference

See [`.env.example`](.env.example), [`backend/.env.example`](backend/.env.example), and [`frontend/.env.example`](frontend/.env.example).

| Variable | Scope | Required | Default | Purpose |
| --- | --- | --- | --- | --- |
| `PORT` | Backend | No | `5000` | Express server port |
| `NODE_ENV` | Backend | No | `development` | Runtime mode |
| `CORS_ORIGIN` | Backend | Yes (prod) | `http://localhost:5173` | Comma-separated allowed frontend origin(s) |
| `MAX_FILE_SIZE_MB` | Backend | No | `5` | Max `.pdf`/`.txt` upload size in MB |
| `MAX_CONTRACT_CHARS` | Backend | No | `120000` | Max extracted/pasted characters analyzed |
| `GEMINI_API_KEY` | Backend | **Yes** | — | Google Gemini API key (server-side only) |
| `GEMINI_MODEL` | Backend | No | `gemini-2.5-flash` | Gemini model ID |
| `FIREBASE_PROJECT_ID` | Backend | Optional | — | Firebase project ID for Admin SDK |
| `FIREBASE_CLIENT_EMAIL` | Backend | Optional | — | Firebase service account email |
| `FIREBASE_PRIVATE_KEY` | Backend | Optional | — | Service account PEM private key (`\n`-escaped) |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Backend | Optional | — | Alternative single-line service account JSON |
| `FIRESTORE_COLLECTION` | Backend | No | `contract_analyses` | Firestore collection name |
| `VITE_API_BASE_URL` | Frontend | Yes | `http://localhost:5000` | Public URL of the Express backend |

---

## Firestore Data Model & Access Control

### Collection: `contract_analyses`
Each saved document stores only the parsed text and structured analysis JSON (binary `.pdf` / `.txt` files are **never** persisted):

```json
{
  "title": "Fresher Software Engineer Offer Letter (Fictional Demo)",
  "sourceType": "demo | pdf | txt | paste",
  "documentType": "Employment Offer Letter",
  "overallRiskScore": 84,
  "riskVerdict": "High Risk — Negotiate First",
  "redFlagCounts": { "high": 4, "medium": 2, "low": 1, "total": 7 },
  "keyFactsCount": 8,
  "citationsCount": 11,
  "contractText": "...",
  "analysis": { "...": "validated structured analysis JSON" },
  "meta": {
    "model": "gemini-2.5-flash",
    "responseTimeMs": 3420,
    "verifiedCitations": 11,
    "unverifiedCitations": 0
  },
  "createdAt": "Firestore ServerTimestamp",
  "createdAtIso": "2026-07-15T10:30:00.000Z"
}
```

### Access Control & Security Posture
- **Server-Only Privileged Access:** The frontend never embeds Firebase credentials or the Firestore client SDK. All reads, writes, and deletes pass through the Express API (`backend/src/services/firestoreService.js`) using `firebase-admin`.
- **Recommended Firestore Security Rules:** Because access is mediated exclusively by the backend Admin SDK (which bypasses client rules), lock down direct client access in Firebase Console:
  ```javascript
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /{document=**} {
        allow read, write: if false;
      }
    }
  }
  ```
- **No Unfounded Auth Claims:** This MVP does not implement end-user login or per-user ACLs; saved analyses in the configured collection are shared within that deployment instance. For multi-tenant production deployments, add Firebase Authentication / JWT verification in Express and scope records by authenticated `uid`.

### Data Retention Policy
- **Temporary Uploads:** Uploaded `.pdf` and `.txt` files are written with randomized UUID filenames inside `os.tmpdir()/contractlens-uploads` and deleted immediately inside a `finally` block right after text extraction.
- **Saved Analyses:** Records persist in Firestore only when saving is enabled and Firebase is configured. Users can delete any record at any time via the History UI (`DELETE /api/history/:id`). For production deployments handling sensitive contracts, configure a Firestore TTL policy (e.g., 30–90 days on a `expiresAt` field) and advise users to redact personal identifiers before pasting.

---

## Deployment Guide (Firebase, Render, Vercel)

### 1. Firebase Setup
1. Create a project in [Firebase Console](https://console.firebase.google.com/) and enable **Cloud Firestore**.
2. Apply the strict deny-all client security rules shown above (`allow read, write: if false;`).
3. Go to **Project Settings → Service Accounts → Generate new private key**.
4. Extract `project_id`, `client_email`, and `private_key` for Render environment variables (never commit the JSON file).

### 2. Backend Deployment on Render
1. Create a new **Web Service** on [Render](https://render.com/) connected to your repository.
2. Set **Root Directory** to `backend`.
3. **Build Command:** `npm install`
4. **Start Command:** `npm start`
5. Add Environment Variables:
   - `NODE_ENV=production`
   - `PORT=5000` *(or Render's injected port)*
   - `GEMINI_API_KEY=<your-gemini-key>`
   - `GEMINI_MODEL=gemini-2.5-flash`
   - `CORS_ORIGIN=https://<your-vercel-app>.vercel.app`
   - `MAX_FILE_SIZE_MB=5`
   - `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` (optional)
6. Deploy and verify `https://<your-render-service>.onrender.com/api/health`.

### 3. Frontend Deployment on Vercel
1. Import the repository in [Vercel](https://vercel.com/).
2. Set **Root Directory** to `frontend` (Framework Preset: **Vite**).
3. Add Environment Variable:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com`
4. Deploy. Update `CORS_ORIGIN` on Render if your Vercel preview/custom domain changes.

---

## Irys Benchmark & Comparison

The table below compares **ContractLens** against the **Irys Long-Context / Web platform** across core contract-review dimensions. Because controlled side-by-side latency and accuracy runs against external Irys deployments depend on live document sets and session conditions, **unperformed benchmark numbers are explicitly marked as qualitative or *To be evaluated***—no measured metrics are fabricated. Users can record live sessions using ContractLens's built-in **Benchmark / Model Notes** tab.

| Dimension | ContractLens | Irys Long-Context / Web Platform | Evaluation Status |
| --- | --- | --- | --- |
| **Fact Extraction** | Enforces a typed JSON schema (`key_facts` across 8 contract categories) and explicitly marks absent clauses as `"Not stated in contract"`. | Supports general long-context Q&A and prompt-driven summaries over uploaded files or web context depending on user prompt structure. | **Qualitative** (schema-enforced vs prompt-driven) |
| **Verbatim Citations** | Post-processes every claim through `citationVerifier.js` to match substrings in source text, builds a numbered citation trail, and scrolls/highlights passages in the document viewer. | Can quote passages when prompted in conversation, without a built-in side-by-side contract clause highlighter or automated substring verification pass. | **Qualitative** (automated substring check vs chat output) |
| **User Experience** | Purpose-built split-screen contract workspace with risk gauge, severity filters, safer counter-clause rewrites, negotiation email builder, Markdown/PDF export, and Firestore history. | General-purpose chat/research interface without dedicated contract risk scoring, counter-clause builders, or negotiation email drafting workflows. | **Qualitative** (task-specific UI vs general workspace) |
| **Measured Latency & Recall** | Measured per request (`meta.responseTimeMs`) and displayed inside Dashboard and Compare Mode. | Dependent on prompt length, platform tier, and network round-trip. | **To be evaluated** via live user runs in Compare Mode |

---

## License

Released under the [MIT License](LICENSE).

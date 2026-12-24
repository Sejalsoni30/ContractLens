<div align="center">

# ContractLens

**AI-powered plain-English contract risk & clause intelligence for students, freelancers, and everyday signers.**

[![License: MIT](https://img.shields.io/badge/License-MIT-18181B?style=flat-square)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-0EA5E9?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js 20+](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express 4](https://img.shields.io/badge/Express-4-18181B?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-Flash_Latest-4285F4?style=flat-square&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Firebase Firestore](https://img.shields.io/badge/Firebase-Firestore-FFCA28?style=flat-square&logo=firebase&logoColor=18181B)](https://firebase.google.com/)

[Live Demo (`YOUR_VERCEL_URL`)](https://YOUR_VERCEL_URL) · [Backend API (`YOUR_RENDER_URL`)](https://YOUR_RENDER_URL) · [Report Bug](https://github.com/Sejalsoni30/ContractLens/issues/new) · [Request Feature](https://github.com/Sejalsoni30/ContractLens/issues/new)

> *Disclaimer: AI-generated analysis for informational purposes only — not legal advice.*

</div>

---

## Problem → Solution

Students, fresh graduates, freelancers, and tenants frequently sign dense offer letters, contractor agreements, and residential leases without spotting one-sided traps buried in legal boilerplate.

| Without ContractLens | With ContractLens |
| --- | --- |
| **Hidden traps go unnoticed** — 2-year service bonds, unpaid overtime, 18-month non-competes, uncapped revisions, personal-time IP capture, and 6-month deposit deduction traps. | **Instant structured risk intelligence** — Animated `0–100` risk score, severity-ranked red flags (`High` / `Medium` / `Low`), plain-English impact, and missing-safeguard checklists. |
| **AI summaries can hallucinate quotes** — Generic chatbots often paraphrase clauses inside quotation marks or invent missing terms. | **Zero-Hallucination Citation Grounding** — [`citationVerifier.js`](backend/src/services/citationVerifier.js) checks every quote across spaces and line breaks, removes unverified quotes (marking claims `"Unverified"`), and highlights using exact matched character offsets. |
| **Sensitive IDs & vague scores** — Raw contracts often expose Aadhaar, PAN, phone, or bank details, while opaque AI scores hide why a contract is risky. | **Privacy Masking & Deterministic Scoring** — [`piiMasker.js`](backend/src/services/piiMasker.js) masks PII before Gemini/Firestore, [`riskScorer.js`](backend/src/services/riskScorer.js) computes scores from documented clause weights, and **"Analyze without saving"** avoids persistence. |
| **No clear path from review to action** — Knowing a clause is risky still leaves signers unsure what leaving costs or what to ask back. | **Exit Calculator, Offer Compare & Hindi Support** — Interactive **"What if I leave?"** calculator, side-by-side offer letter comparison, **English / हिंदी** explanations keeping original quotes unchanged, and negotiation email drafting. |

---

## Core Features

### 📄 Input, OCR & Demo Mode
- **Multi-Format Upload & Paste:** Accepts text-based `.pdf`, `.txt`, and scanned PDFs or photos (`.png`, `.jpg`, `.jpeg`, `.webp`) up to `MAX_FILE_SIZE_MB`, plus raw pasted text.
- **OCR with Pre-Analysis Review:** Automatically runs `tesseract.js` OCR (rendering scanned PDF pages via `@napi-rs/canvas` + `pdfjs-dist`) and lets users inspect and edit extracted text before running analysis.
- **Hardened File Parsing:** Validates extensions, MIME types, `%PDF-` / PNG / JPEG / WebP magic bytes, and binary payloads, deleting temporary files immediately in a `finally` block.
- **One-Click Fictional Demo Contracts:** Test end-to-end without uploading a file using three realistic illustrative samples:
  1. **Fresher Software Engineer Offer Letter** — 2-year service bond (`₹2,50,000`), 18-month pan-India non-compete, unpaid overtime, personal-device IP assignment.
  2. **Freelance Web Development Agreement** — Uncapped revisions, broad background IP transfer, Net-60 subjective sign-off, zero kill fee.
  3. **Residential Rental Agreement** — 10% automatic annual rent escalation, 6-month security deposit deduction traps, unannounced landlord entry.

### 🧠 AI Risk Intelligence & Grounding
- **Schema-Enforced Gemini Output + Untrusted Framing:** Uses `@google/genai` with `responseSchema` (`GEMINI_MODEL=gemini-flash-latest` with automatic Flash model fallback), Zod validation, and nonce-tagged `<UNTRUSTED_CONTRACT_DOCUMENT>` prompt isolation.
- **Deterministic Risk Score Breakdown:** [`riskScorer.js`](backend/src/services/riskScorer.js) computes scores in code from documented severity weights (`High: 18`, `Medium: 10`, `Low: 4`) × clause category multipliers (`1.0x–1.4x`), plus a transparent UI breakdown table.
- **Exact Verbatim Verification & Legal Nuance:** Tolerates spaces/line breaks, removes unverified quotes (marking the claim `"Unverified"`), never claims a clause is definitely legal/illegal, and explains India Section 27 Contract Act vs. service-bond enforceability nuances while recommending a lawyer.
- **Plain-English & हिंदी (Hindi) Explanations:** View summaries and clause explanations in English, Devanagari Hindi, or bilingual mode while keeping all original contract quotes unchanged.

### 🔍 Decision, Audit & Negotiation UX
- **"What if I leave?" Exit Calculator:** Pick an exit date (and optional start date) to evaluate notice period, bond amount, and deposit at risk linked to verified source clauses—explicitly flagging missing/unclear terms instead of guessing.
- **Compare Two Offer Letters Side by Side:** Compare two offers across **Pay**, **Service Bond**, **Notice Period**, **Non-Compete**, and **IP Assignment**, alongside the existing **Benchmark / Model Notes** comparison view.
- **Position-Based Citation Highlighting & Exports:** Click any verified quote to highlight its exact `[start, end]` character range in the contract viewer, generate a negotiation email, export `.md`, or print/save PDF via `window.print()`.

### 🔒 Privacy, Auth & Security
- **Firebase Anonymous Auth & Per-User Isolation:** Users sign in anonymously on the client (`firebase/auth`); backend [`auth.js`](backend/src/middleware/auth.js) verifies the ID token and restricts listing, opening, and deleting to `ownerUid` (legacy ownerless records are hidden).
- **Automatic PII Masking & Ephemeral Mode:** Masks Aadhaar, PAN, phone, and bank account numbers before sending text to Gemini or Firestore, plus an **"Analyze without saving"** toggle.
- **Graceful Degradation:** Returns clear `401` / `503` diagnostics when auth, Gemini, or Firestore credentials are unconfigured without breaking the workspace.

---

## Screenshots & Demo Media

> Drop captures into `docs/screenshots/` and remove the comment wrappers below to publish live previews.

### Hero Walkthrough
<!-- Recommended: 1280x720 (16:9) animated GIF showing demo selection -> 4-step loader -> split-screen citation highlight -->
<!-- ![ContractLens Demo Walkthrough](docs/screenshots/hero-walkthrough.gif) -->
*Slot: `docs/screenshots/hero-walkthrough.gif` — Recommended `1280×720` (`16:9`), < 10 MB*

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Upload Workspace &amp; Demo Contracts</strong><br />
      <!-- Recommended: 1280x800 (16:10) PNG -->
      <!-- <img src="docs/screenshots/upload-workspace.png" alt="Upload Workspace" width="100%" /> -->
      <sub>Drop <code>docs/screenshots/upload-workspace.png</code> (<code>1280×800</code>, <code>16:10</code>)</sub>
    </td>
    <td width="50%" align="center">
      <strong>Split-Screen Risk Dashboard</strong><br />
      <!-- Recommended: 1280x800 (16:10) PNG -->
      <!-- <img src="docs/screenshots/risk-dashboard.png" alt="Split-Screen Risk Dashboard" width="100%" /> -->
      <sub>Drop <code>docs/screenshots/risk-dashboard.png</code> (<code>1280×800</code>, <code>16:10</code>)</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Verbatim Highlight &amp; Email Generator</strong><br />
      <!-- Recommended: 1280x800 (16:10) PNG -->
      <!-- <img src="docs/screenshots/citation-and-email.png" alt="Verbatim Highlight and Email Generator" width="100%" /> -->
      <sub>Drop <code>docs/screenshots/citation-and-email.png</code> (<code>1280×800</code>, <code>16:10</code>)</sub>
    </td>
    <td width="50%" align="center">
      <strong>Compare Mode &amp; Firestore History</strong><br />
      <!-- Recommended: 1280x800 (16:10) PNG -->
      <!-- <img src="docs/screenshots/compare-and-history.png" alt="Compare Mode and History" width="100%" /> -->
      <sub>Drop <code>docs/screenshots/compare-and-history.png</code> (<code>1280×800</code>, <code>16:10</code>)</sub>
    </td>
  </tr>
</table>

---

## System Architecture

```mermaid
flowchart LR
    U["User Browser (React 19 + Firebase Anon Auth)"] -->|Bearer ID Token + Upload / Text| API["Express API (Render)"]
    API -->|Verify ID Token| AUTH["Firebase Admin Auth"]
    API -->|Parse PDF / TXT / Image OCR + Temp Cleanup| PARSER["Multer v2 + pdfjs-dist + Tesseract.js"]
    PARSER -->|Mask Aadhaar, PAN, Phone & Bank| PII["PII Masker"]
    PII -->|Nonce-Wrapped Untrusted Text| GEMINI["Google Gemini API (@google/genai)"]
    GEMINI -->|JSON Schema Output| VERIFIER["Zod + Quote Verifier + Risk Scorer"]
    VERIFIER -->|Owner-Scoped Read / Write / Delete| FIRESTORE[("Firestore (contract_analyses)")]
    VERIFIER -->|Verified Report, Hindi & Breakdown| U
```

### API Surface (`backend/src/routes/`)
| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service status, Gemini/Firestore readiness, and configured upload limits |
| `GET` | `/api/samples` & `/api/samples/:id` | Retrieve the 3 built-in fictional demo contracts |
| `POST` | `/api/analyze` | Mask PII, analyze contract (`pdf`/`txt`/`image`/`sampleId`/`paste`), score risks, and optionally save under `ownerUid` |
| `POST` | `/api/analyze/extract` | Extract text from `.pdf`, `.txt`, or photos (running OCR for scans/images) for pre-analysis review |
| `POST` | `/api/analyze/hindi` | Generate plain Hindi explanations for summary & red flags while leaving original quotes untouched |
| `GET` / `POST` / `DELETE` | `/api/history`, `/api/history/:id` | Authenticated, owner-scoped Firestore CRUD (requires verified Firebase ID token) |

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4, Framer Motion, Lucide React, Firebase Web SDK (Anonymous Auth), Inter Typography |
| **Backend** | Node.js 20+, Express 4, Helmet, CORS, Multer v2, `pdfjs-dist`, `tesseract.js`, `@napi-rs/canvas`, Zod |
| **AI & Grounding** | Google Gemini Flash (`@google/genai`) + PII Masker + Substring Quote Verifier + Weighted Risk Scorer |
| **Persistence & Auth** | Firebase Admin SDK (`firebase-admin`) Auth + Cloud Firestore |
| **Hosting** | Vercel (Frontend) · Render (Backend API) |

---

## Quick Start (Local Development)

### Prerequisites
- **Node.js** `v20+` and **npm**
- A **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)
- *(Optional)* A **Firebase** project with Firestore and a Service Account key for persistent History

### 1. Clone & Install
```bash
git clone https://github.com/Sejalsoni30/ContractLens.git
cd ContractLens

cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure Environment Variables
```bash
# From the repository root
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Add your `GEMINI_API_KEY` (and optional Firebase Admin credentials) inside `backend/.env`. Keep `VITE_API_BASE_URL=http://localhost:5000` in `frontend/.env`.

### 3. Run Locally
```bash
# Terminal 1 — Express REST API (http://localhost:5000)
cd backend
npm run dev
```

```bash
# Terminal 2 — Vite React App (http://localhost:5173)
cd frontend
npm run dev
```

### 4. Verify Tests, Evaluation & Production Build
```bash
# Backend unit + HTTP API + OCR + Auth isolation test suite
cd backend
npm test

# Hand-labelled sample contract evaluation (requires GEMINI_API_KEY for live metrics)
npm run eval

# Frontend production bundle build
cd ../frontend
npm run build
```

---

## Reference & Deep Dives

<details>
<summary><strong>Environment Variables Reference</strong> — Full backend & frontend configuration options</summary>

See [`.env.example`](.env.example), [`backend/.env.example`](backend/.env.example), and [`frontend/.env.example`](frontend/.env.example).

| Variable | Scope | Required | Default | Purpose |
| --- | --- | --- | --- | --- |
| `PORT` | Backend | No | `5000` | Express server port |
| `NODE_ENV` | Backend | No | `development` | Runtime mode (`development` / `production`) |
| `CORS_ORIGIN` | Backend | Yes (prod) | `http://localhost:5173` | Comma-separated allowed frontend origin(s) |
| `MAX_FILE_SIZE_MB` | Backend | No | `5` | Maximum `.pdf`/`.txt` upload size in MB |
| `MAX_CONTRACT_CHARS` | Backend | No | `120000` | Maximum characters accepted for analysis |
| `GEMINI_API_KEY` | Backend | **Yes** | — | Google Gemini API key (server-side only) |
| `GEMINI_MODEL` | Backend | No | `gemini-flash-latest` | Gemini model identifier (auto-falls back via `models.list()`) |
| `FIREBASE_PROJECT_ID` | Backend | Optional | — | Firebase project ID for Admin SDK |
| `FIREBASE_CLIENT_EMAIL` | Backend | Optional | — | Firebase service account email |
| `FIREBASE_PRIVATE_KEY` | Backend | Optional | — | Service account PEM private key (`\n`-escaped) |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Backend | Optional | — | Alternative single-line service account JSON |
| `FIRESTORE_COLLECTION` | Backend | No | `contract_analyses` | Target Firestore collection name |
| `VITE_API_BASE_URL` | Frontend | Yes | `http://localhost:5000` | Public URL of the Express backend API |
| `VITE_FIREBASE_API_KEY` | Frontend | Optional | — | Firebase Web App API key (Anonymous Auth) |
| `VITE_FIREBASE_AUTH_DOMAIN` | Frontend | Optional | — | Firebase Auth domain (`<project>.firebaseapp.com`) |
| `VITE_FIREBASE_PROJECT_ID` | Frontend | Optional | — | Firebase project ID for Web SDK |
| `VITE_FIREBASE_APP_ID` | Frontend | Optional | — | Firebase Web App ID |

</details>

<details>
<summary><strong>Firestore Data Model, Security Rules &amp; Data Retention Policy</strong></summary>

### Collection: `contract_analyses`
Saved documents store only extracted/pasted text and structured analysis JSON — **uploaded binary `.pdf` / `.txt` files are never stored in Firestore**:

```json
{
  "ownerUid": "firebase-anonymous-uid",
  "title": "Fresher Software Engineer Offer Letter (Fictional Demo)",
  "sourceType": "demo | pdf | txt | image | paste",
  "documentType": "Employment Offer Letter",
  "overallRiskScore": 84,
  "riskVerdict": "High Risk — Negotiate First",
  "redFlagCounts": { "high": 4, "medium": 2, "low": 1, "total": 7 },
  "keyFactsCount": 8,
  "citationsCount": 11,
  "contractText": "... (PII masked before storage) ...",
  "analysis": { "...": "validated structured analysis + score_breakdown + exit_terms" },
  "meta": {
    "model": "gemini-2.5-flash",
    "responseTimeMs": 3420,
    "verifiedCitations": 11,
    "piiMasking": { "totalMasked": 0, "aadhaar": 0, "pan": 0, "phone": 0, "bankAccount": 0 }
  },
  "createdAt": "Firestore ServerTimestamp",
  "createdAtIso": "2026-07-15T10:30:00.000Z"
}
```

### Access Control Posture
- **Firebase Anonymous Auth + Server Token Verification:** The frontend initializes Firebase Anonymous Auth (`signInAnonymously`), and the Express backend verifies `Authorization: Bearer <idToken>` on every `/api/history*` request via `firebase-admin/auth`.
- **Owner-Only Isolation & Legacy Hiding:** Users can list, open, and delete **only** records where `ownerUid === req.user.uid`. Legacy Firestore records without an `ownerUid` are automatically filtered out and return `404`.
- **Recommended Security Rules:** Because the Admin SDK mediates all reads/writes, deny all direct client access in Firebase Console:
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

### Data Retention Policy
- **Temporary Uploads:** Uploaded `.pdf` and `.txt` files are written with UUID filenames under `os.tmpdir()/contractlens-uploads` and deleted immediately inside a `finally` block once text is extracted.
- **Saved Analyses:** Saved analyses remain in Firestore until explicitly deleted via the History UI (`DELETE /api/history/:id`). For production deployments handling sensitive contracts, add a Firestore TTL field (`expiresAt`, e.g., 30–90 days) and advise users to redact personal identifiers before pasting.

</details>

<details>
<summary><strong>Production Deployment Guide (Firebase, Render &amp; Vercel)</strong></summary>

### 1. Firebase Setup (Optional Auth & History)
1. Create a project in [Firebase Console](https://console.firebase.google.com/), enable **Cloud Firestore**, and enable **Authentication → Sign-in method → Anonymous**.
2. Apply the deny-all client rule above (`allow read, write: if false;`).
3. Under **Project Settings → Service Accounts**, generate a private key for Render (`project_id`, `client_email`, `private_key`).
4. Under **Project Settings → General → Your apps (Web)**, copy the public Web App keys (`apiKey`, `authDomain`, `projectId`, `appId`) for Vercel.

### 2. Deploy Backend on Render
1. Create a **Web Service** on [Render](https://render.com/) connected to `Sejalsoni30/ContractLens`.
2. Set **Root Directory** to `backend`, **Build Command** to `npm install`, and **Start Command** to `npm start`.
3. Configure environment variables:
   - `NODE_ENV=production`
   - `PORT=5000` *(or Render's default)*
   - `GEMINI_API_KEY=<your-gemini-key>`
   - `GEMINI_MODEL=gemini-flash-latest`
   - `CORS_ORIGIN=https://YOUR_VERCEL_URL`
   - `MAX_FILE_SIZE_MB=5`
   - `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` *(optional)*
4. Verify `https://YOUR_RENDER_URL/api/health` returns `{"status":"ok"}`.

### 3. Deploy Frontend on Vercel
1. Import `Sejalsoni30/ContractLens` in [Vercel](https://vercel.com/).
2. Set **Root Directory** to `frontend` (Framework Preset: **Vite**; SPA rewrites are preconfigured in [`frontend/vercel.json`](frontend/vercel.json)).
3. Add `VITE_API_BASE_URL=https://YOUR_RENDER_URL` (and optional `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` for Anonymous Auth).
4. Deploy and update `CORS_ORIGIN` on Render with your live `https://YOUR_VERCEL_URL`.

</details>

<details>
<summary><strong>Irys Benchmark &amp; Comparison</strong> — Qualitative comparison &amp; evaluation scope</summary>

The table below compares **ContractLens** against the **Irys Long-Context / Web platform**. Because controlled benchmark runs depend on live session inputs and target deployments, **unperformed comparisons are explicitly marked as *Qualitative* or *To be evaluated***—no measured results are invented. Users can record live side-by-side runs directly inside ContractLens's **Benchmark / Model Notes** view.

| Dimension | ContractLens | Irys Long-Context / Web Platform | Evaluation Status |
| --- | --- | --- | --- |
| **Fact Extraction** | Enforces a typed JSON schema (`key_facts` across 8 contract categories) and explicitly marks absent clauses as `"Not stated in contract"`. | Supports general long-context Q&A and prompt-driven summaries over uploaded documents depending on user prompt structure. | **Qualitative** *(schema-enforced vs prompt-driven)* |
| **Verbatim Citations** | Verifies quotes against source text in [`citationVerifier.js`](backend/src/services/citationVerifier.js), indexes citations `[1..N]`, and highlights exact passages in the document viewer. | Can quote passages when instructed in chat, without an automated substring verification pass or split-screen clause highlighter. | **Qualitative** *(automated substring check vs chat output)* |
| **User Experience** | Purpose-built contract review workflow: risk gauge, severity filters, safer rewrites, negotiation email draft, `.md`/PDF exports, and Firestore history. | General-purpose chat/research interface without dedicated contract risk scoring, counter-clause builders, or negotiation email generators. | **Qualitative** *(task-specific UI vs general workspace)* |
| **Measured Latency &amp; Recall** | Tracks per-request `meta.responseTimeMs`, `citations.length`, and `key_facts.length` inside the dashboard and Compare Mode. | Dependent on prompt length, model tier, and network round-trip. | **To be evaluated** *(via live Compare Mode runs)* |

</details>

---

## Roadmap

- [x] **Anonymous User Isolation:** Firebase Anonymous Auth + server-side `verifyIdToken` + `ownerUid` Firestore filtering.
- [x] **OCR Pipeline for Scanned PDFs & Photos:** `tesseract.js` + `@napi-rs/canvas` extraction with editable pre-analysis review.
- [x] **Deterministic Scoring, Exit Calculator, Offer Compare & Hindi Mode:** Transparent clause weights, exit date risk calculator, 5-point offer comparison, and Devanagari Hindi explanations.
- [ ] **Account Linking (Google / Email Sign-In):** Upgrade anonymous sessions so users can access history across devices.
- [ ] **Live Irys Benchmark Suite:** Capture and publish reproducible latency, fact-recall, and citation-precision benchmarks with `npm run eval` and Compare Mode.
- [ ] **Side-by-Side Redline Diffs:** Visual inline diff comparing original risky clauses against suggested safer rewrites.

---

## License & Author

Licensed under the [MIT License](LICENSE).

Built by **Sejal Soni** ([@Sejalsoni30](https://github.com/Sejalsoni30)) · [ContractLens Repository](https://github.com/Sejalsoni30/ContractLens)

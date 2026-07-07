# AI-Powered CSV Importer — GrowEasy Assignment

Upload any CSV file (Facebook leads, Google Ads exports, real estate CRMs, etc.) and AI automatically maps columns to GrowEasy CRM format.

## Tech Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express
- **AI**: Google Gemini 2.5 Flash

## Features

- Drag & drop or file picker CSV upload
- Client-side CSV preview (no AI yet)
- Confirm step before AI processing
- Batch AI extraction with retry logic
- Results table with imported / skipped stats
- Dark mode UI

---

## Local Setup

### Prerequisites

- Node.js 18+
- A [Google Gemini API key](https://aistudio.google.com/app/apikey)

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd ai-powered-csv-importer
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
npm install
npm run dev
```

Backend runs on `http://localhost:5000`

### 3. Frontend

```bash
cd frontend
cp .env.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:5000 (already set)
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`

---

## Docker Setup

```bash
# From project root
cp backend/.env.example backend/.env
# Edit backend/.env with your GEMINI_API_KEY

docker-compose up --build
```

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/preview` | Parse CSV, return raw rows (no AI) |
| POST | `/api/import` | Parse CSV + AI extraction, return CRM records |
| GET | `/health` | Health check |

Both endpoints accept `multipart/form-data` with a `file` field.

### Response format (`/api/import`)

```json
{
  "imported": [ { "name": "...", "email": "...", ... } ],
  "skipped": [ { "skip_reason": "...", "original": {} } ],
  "total_imported": 4,
  "total_skipped": 1
}
```

---

## CRM Fields Extracted

`created_at`, `name`, `email`, `country_code`, `mobile_without_country_code`, `company`, `city`, `state`, `country`, `lead_owner`, `crm_status`, `crm_note`, `data_source`, `possession_time`, `description`

---

## Position Applied For

Software Developer Intern

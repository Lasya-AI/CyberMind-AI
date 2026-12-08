# CyberMind AI — Backend

FastAPI backend for CyberMind AI, an academic prototype (AIML college
mini-project) that analyzes suspicious text messages and returns an
explainable scam-risk assessment. This is **not** a certified security or
threat-intelligence product.

## 1. Architecture

```
React/Vite Frontend  (../src)
        ↓  POST /api/v1/analyze/text
FastAPI route          app/routes/analyze.py
        ↓
NLP preprocessing       app/services/nlp_service.py
        ↓
TF-IDF + Logistic Regression   app/services/ml_service.py  (models/*.joblib)
        ↓
Indicator engine (rules)       app/services/indicator_service.py
        ↓
Risk engine (deterministic)    app/services/risk_engine.py
        ↓
Explanation layer (template today, LLM-ready) app/services/explanation_service.py
        ↓
Structured JSON response → React dashboard
```

The pipeline order is fixed and enforced by `app/routes/analyze.py`: the ML
model and indicator engine decide the verdict; the explanation layer only
describes that decision afterward. A future GenAI layer plugs into
`explanation_service.py` without touching anything upstream of it.

Folder layout:

```
backend/
├── app/
│   ├── main.py            FastAPI app, CORS, error handling
│   ├── config.py          env-driven settings (.env)
│   ├── routes/             health.py, analyze.py
│   ├── schemas/            analysis.py — Pydantic request/response models
│   └── services/           nlp_service, ml_service, indicator_service,
│                            risk_engine, explanation_service
├── ml/                     train.py, evaluate.py, predict.py
├── data/
│   ├── raw/                put your real dataset CSV here
│   ├── processed/          (reserved for cleaned/derived data)
│   └── demo/                demo_dataset.csv — SYNTHETIC DEMO DATA ONLY
├── models/                 trained .joblib files land here (git-ignored)
├── tests/                  pytest suite
├── requirements.txt
└── .env.example
```

## 2. Python version

Python **3.11**. Check with `python --version` before creating the virtual
environment.

## 3. Virtual environment setup

All commands below are run from inside the `backend/` folder.

**Windows (PowerShell):**
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

If PowerShell says "running scripts is disabled on this system", either run
this once for the current window only (safe, nothing permanent changes):
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```
or skip activation and call the venv's Python directly, e.g.
`.\.venv\Scripts\python.exe -m pip install -r requirements.txt`.

**macOS / Linux:**
```
cd backend
python3 -m venv .venv
source .venv/bin/activate
```

You should see `(.venv)` in your terminal prompt once activated. Never
install packages globally — always activate the virtual environment first.

## 4. Install dependencies

```
pip install -r requirements.txt
```

## 5. Configure environment variables

```
Copy-Item .env.example .env   (PowerShell)
cp .env.example .env           (macOS/Linux)
```

The defaults already allow the Vite dev server (`http://localhost:5173`).
No API keys are required — this backend works fully offline (see the GenAI
note below).

## 6. Train the model (required before /analyze/text works)

The API will not silently fake a prediction — if no trained model exists,
`/api/v1/analyze/text` returns HTTP 503 with a clear message. Train once
before starting the server:

```
python -m ml.train
```

By default this trains on `data/demo/demo_dataset.csv` — a small,
**synthetic, hand-authored dataset** that exists only to verify the
pipeline works end-to-end (see `data/demo/README.md`). Metrics from it are
not representative of real-world performance and should not be reported as
such.

Once your team's real dataset is ready (CSV columns: `message,label,category,language,source`,
`label` = `legitimate`/`scam`), place it in `data/raw/` and train on it instead:

```
python -m ml.train --dataset data/raw/final_dataset.csv
```

Training prints accuracy, precision, recall, F1, and the confusion matrix
for the held-out test split, and saves:
- `models/tfidf_vectorizer.joblib`
- `models/scam_classifier.joblib`
- `models/evaluation_metrics.json`

To re-evaluate a saved model against a separate labeled CSV without
retraining:
```
python -m ml.evaluate --dataset data/raw/holdout_set.csv
```

To sanity-check a single message from the command line:
```
python -m ml.predict "Your bank KYC has expired. Click this link immediately."
```

## 7. Run the backend

```
uvicorn app.main:app --reload --port 8000
```

- API root: http://127.0.0.1:8000
- Swagger UI: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/api/v1/health

## 8. API endpoints

### `GET /`, `GET /health`, `GET /model-info`

`/health` (also at `/api/v1/health`) reports status and whether a model is
trained. `/model-info` reports the model type, classes, and the evaluation
metrics saved by training (`trained_on_demo_data` tells you if they came from
the synthetic demo file; if so they are NOT real-world performance).

### `POST /api/v1/analyze` (simplified)

Request: `{ "message": "..." }`

Response fields: `prediction` (`legitimate` | `suspicious` | `scam`),
`risk_score` (0-100), `risk_level` (`LOW` | `MEDIUM` | `HIGH`), `category`,
`ml_scam_probability`, `indicators` (each with `name`, `description`,
`evidence`), `explanation`, `recommendations`, `disclaimer`, `model_version`.
Everything is computed from the actual pipeline; nothing is hardcoded.
`LOW` < 25, `MEDIUM` 25-59, `HIGH` >= 60 (same cut-offs as the verdict).

The React dashboard uses the more detailed `POST /api/v1/analyze/text`
below (same pipeline, richer fields). Both share `services/analysis_pipeline.py`.

### `GET /api/v1/health`
```json
{
  "status": "ok",
  "service": "CyberMind AI Backend",
  "version": "0.1.0",
  "model_trained": true
}
```

### `POST /api/v1/analyze/text`

Request:
```json
{ "text": "Your bank KYC has expired. Click this link immediately to update your account." }
```

Response (200):
```json
{
  "verdict": "scam",
  "category": "banking_kyc",
  "category_label": "Banking / KYC Scam",
  "risk_score": 87,
  "risk_level": "high",
  "confidence": 0.91,
  "indicators": [
    { "name": "urgency", "label": "Urgency Detected", "evidence": "immediately", "weight": 15, "severity": "high" }
  ],
  "explanation": "...",
  "recommended_actions": ["Do not click the link in this message.", "..."],
  "attack_flow": ["Suspicious Message", "Creates Urgency", "..."],
  "disclaimer": "ML-based estimate from an academic prototype, not verified threat intelligence.",
  "model_version": "tfidf-logistic-v1"
}
```

Errors:
- `422 Unprocessable Entity` — empty/whitespace-only text, missing `text` field, or text over 10,000 characters.
- `503 Service Unavailable` — no trained model found yet (run `python -m ml.train`).
- `500 Internal Server Error` — unexpected error; details are logged server-side only, never returned to the client.

## 9. Dataset format (for the real dataset)

CSV with these columns:

| column   | required | notes                                              |
|----------|----------|-----------------------------------------------------|
| message  | yes      | the raw message text                                |
| label    | yes      | `legitimate` or `scam` (binary target for now)      |
| category | yes      | free-text category tag, reserved for future multi-class training |
| language | yes      | e.g. `en` — reserved for future language-specific handling |
| source   | yes      | where the row came from, for dataset provenance     |

Do **not** collect real users' private messages. Use synthetic examples,
publicly available scam-message datasets, or messages contributed
voluntarily and stripped of personal identifiers.

## 10. Testing

```powershell
pytest
```

`tests/conftest.py` trains a model on the demo dataset automatically if no
trained model exists yet, so the suite is self-contained. Covers:
- `GET /api/v1/health`
- `POST /api/v1/analyze/text` with a legitimate message, a scam-like
  message, an empty message, a whitespace-only message, an oversized
  message, a missing `text` field, and a simulated "model not trained" case.

## 11. Frontend integration

`src/api/analysisService.js` in the React project calls
`POST {VITE_API_BASE_URL}/api/v1/analyze/text`. If the backend is not running
or times out, the Analyze page shows a friendly error instead of fake data.
For frontend-only work, set `VITE_USE_MOCK=true` in the frontend `.env` to use
clearly-labelled sample results.

```powershell
# Terminal 1 (backend folder, venv active)
uvicorn app.main:app --reload --port 8000

# Terminal 2 (project root)
Copy-Item .env.example .env
npm install
npm run dev
```

## 12. Future GenAI integration

No LLM API key is required today — `app/services/explanation_service.py`
uses `TemplateExplanationProvider`, a fully offline, rule-based explanation
generator. To add a real LLM later:

1. Implement a new class in `explanation_service.py` that subclasses
   `ExplanationProvider` and implements `explain(verdict, category,
   risk_level, indicators)`, calling your LLM of choice with those
   already-decided values as context.
2. Swap the module-level `explanation_provider` instance to use it.
3. Nothing else changes — the LLM only rephrases a decision the ML +
   indicator + risk pipeline already made; it can never change the
   verdict, category, or risk_score.

## 13. Security & academic-quality notes

- No API keys are hardcoded anywhere; `.env` is git-ignored.
- Raw message text is never logged — only its length (see `analyze.py`).
- The backend never claims verified threat intelligence or "detects all
  scams" — every response includes an explicit disclaimer.
- The demo dataset is clearly separated and documented as synthetic; real
  private messages must never be collected or committed to this repo.

## 14. Known limitations

- The model is trained on a tiny synthetic demo set until your real dataset
  is added. High scores on it say nothing about real-world accuracy.
- TF-IDF + Logistic Regression only sees word patterns; it can miss
  scams written in new wording, other languages, or with obfuscated spelling.
- Indicator rules are hand-written regexes (not machine learning) and can
  both miss scams and flag genuine messages.
- The risk score is a documented heuristic, not a calibrated probability.
- Category detection is rule-assisted, not a trained multi-class model.
- Text only: no OCR, QR scanning, or link crawling.

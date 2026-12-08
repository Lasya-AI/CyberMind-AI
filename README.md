# CyberMind AI — AI-Powered Digital Scam Detection and Risk Analysis System

**CyberMind AI** is an AI-powered digital scam detection and risk analysis system developed as an academic AIML mini-project. It analyzes text messages to identify potential scams, detect suspicious indicators, calculate risk scores, and provide safety recommendations.

The project combines Machine Learning and rule-based analysis to help users recognize potentially fraudulent messages.

## 1. Project Objectives

- Identify potentially fraudulent and legitimate text messages.
- Detect suspicious patterns such as urgency, OTP requests, credential requests, and suspicious links.
- Calculate a risk score based on machine learning predictions and detected indicators.
- Provide understandable explanations and safety recommendations.
- Demonstrate how AI and machine learning can support digital scam awareness.

## 2. Key Features

- **Text Message Analysis:** Analyze user-submitted messages.
- **Machine Learning Classification:** TF-IDF feature extraction with Logistic Regression.
- **Suspicious Indicator Detection:** Rule-based detection of scam-related patterns.
- **Risk Assessment:** Generate a heuristic risk score from 0 to 100.
- **Risk Classification:** Display risk levels and verdicts.
- **Explanation:** Present reasons behind the analysis.
- **Attack Flow:** Illustrate a possible scam sequence.
- **Safety Recommendations:** Suggest precautions based on the analysis.
- **Interactive Dashboard:** Display analysis results through a React-based interface.

## 3. Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React 18, Vite |
| Styling | Tailwind CSS |
| Programming Languages | Python, JavaScript |
| Backend | FastAPI |
| Machine Learning | Scikit-learn |
| Feature Extraction | TF-IDF |
| Classification Algorithm | Logistic Regression |
| Data Processing | Pandas, NumPy |
| Model Storage | Joblib |
| API Communication | REST API |

## 4. System Architecture

The system follows this analysis workflow:

1. User enters a text message.
2. Frontend sends the message to the FastAPI backend.
3. NLP preprocessing cleans and normalizes the input.
4. The trained TF-IDF and Logistic Regression model predicts the message classification.
5. The indicator detection engine identifies suspicious patterns.
6. The risk engine calculates a combined risk score.
7. The system generates an explanation and safety recommendations.
8. The frontend displays the analysis results.

## 5. Machine Learning Approach

CyberMind AI uses a supervised machine learning approach.

**Algorithm:** Logistic Regression

**Feature Extraction:** TF-IDF (Term Frequency–Inverse Document Frequency)

**N-gram Range:** Unigrams and bigrams (1, 2)

The classifier predicts whether a message is likely to be:
- Scam
- Legitimate

The system also uses a separate rule-based indicator engine to identify suspicious message characteristics.

**Note:** The risk score is a heuristic assessment and is not a calibrated probability of fraud.

## 6. Project Structure

```text
CyberMind-AI/
│
├── backend/
│   ├── app/
│   │   ├── services/
│   │   ├── schemas/
│   │   └── routes/
│   ├── data/
│   │   ├── demo/
│   │   ├── processed/
│   │   └── raw/
│   ├── ml/
│   ├── models/
│   ├── tests/
│   └── requirements.txt
│
├── src/
│   ├── api/
│   ├── components/
│   ├── data/
│   ├── pages/
│   ├── styles/
│   └── utils/
│
├── .env.example
├── .gitignore
├── package.json
├── index.html
└── README.md
```

## 7. Installation and Execution

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- Git

### Step 1: Clone the repository

```bash
git clone https://github.com/Lasya-AI/CyberMind-AI.git
cd CyberMind-AI
```

### Step 2: Set up the backend

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Train the model:

```bash
python -m ml.train
```

Start the backend server:

```bash
python -m uvicorn app.main:app --reload
```

Backend API:
`http://127.0.0.1:8000`

API documentation:
`http://127.0.0.1:8000/docs`

### Step 3: Set up the frontend

Open another terminal and navigate to the project root.

```bash
npm install
```

Create a `.env` file using `.env.example` and configure:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend:
`http://localhost:5173`

## 8. Current Project Status

| Feature | Status |
|---|---|
| Text message analysis | Implemented |
| ML scam classification | Implemented |
| Suspicious indicator detection | Implemented |
| Risk scoring | Implemented |
| Explanation and recommendations | Implemented |
| Frontend and backend integration | Implemented |
| Screenshot/OCR analysis | Coming Soon |
| URL analysis | Coming Soon |
| Persistent database | Not implemented |
| Backend analysis history | Not implemented |

The History page currently uses mock data. Mock analysis mode is available through the frontend configuration; it is not an automatic fallback when the backend is unavailable.

## 9. Model Evaluation and Limitations

The initial model was trained and evaluated using a small synthetic demonstration dataset.

The initial demo evaluation produced:

- Accuracy: 100%
- Precision: 100%
- Recall: 100%
- F1-score: 100%

These results apply only to the small synthetic demo test split. They do not establish real-world scam detection accuracy or generalization.

Further evaluation using larger, diverse, real-world datasets is required.

## 10. Future Enhancements

- Screenshot-based scam detection using OCR.
- Suspicious URL analysis.
- Multilingual scam message detection.
- Integration with larger real-world datasets.
- Database integration for analysis history.
- Improved model evaluation and calibration.
- Expanded scam detection categories.

## 11. Disclaimer

CyberMind AI is an academic prototype developed for educational and research purposes. Its predictions and risk scores are estimates and should not be treated as verified threat intelligence or definitive proof that a message is fraudulent or safe.

Users should independently verify suspicious communications before sharing sensitive information or making payments.

---

**Project:** CyberMind AI  
**Category:** Artificial Intelligence and Machine Learning  
**Project Type:** Academic Mini-Project
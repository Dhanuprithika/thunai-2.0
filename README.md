# THUNAI 2.0 (துணை 2.0)
> **Tamil-First, Voice-Enabled Digital Independence and Safety Companion for Senior Citizens & Visually Impaired Individuals**

THUNAI 2.0 empowers senior citizens, rural citizens, and individuals with limited digital literacy to safely navigate utility bills, detect fraudulent SMS/calls, manage daily medicine reminders, and trigger instant family SOS assistance through natural Tamil voice interactions.

---

## 🌟 Comprehensive Feature Audit & Status Matrix

| Component | Feature / Capability | Audit Status | Implementation Notes |
| :--- | :--- | :---: | :--- |
| **A. Dashboard** | Welcome message & How Thunai Works | **WORKING** | Large banner, accessible audio introduction, guidance in Tamil. |
| | 6 Activity banner cards with direct routing | **WORKING** | One-tap navigation to Document, Payments, Scam, Reminders, Learning, Family. |
| | Recent Activities audit trail | **WORKING** | Displays user actions and agent orchestrations from SQLite. |
| | Upcoming reminders preview | **WORKING** | In-place completion checkbox toggle and audio cues. |
| | Resume unfinished tasks banner | **WORKING** | Detects pending reminders/tasks and allows one-click resumption. |
| **B. Voice Assistant** | Persistent on every page | **WORKING** | Bottom floating dock with mic button, transcript, and text fallback. |
| | Tamil Speech Recognition & Synthesis | **WORKING** | Web Speech API (`ta-IN`) with Indian voice synthesis. |
| | Mixed Tamil-English voice commands | **WORKING** | Recognizes "EB bill kattanum", "tablet list", "sos", "help", "scam test". |
| | Live states (Listening/Thinking/Speaking) | **WORKING** | Status indicators and animated visual feedback. |
| | Repeat response functionality | **WORKING** | One-click button to replay assistant responses aloud. |
| | Text input fallback | **WORKING** | Persistent input for silent or non-speech environments. |
| **C. Document Reader** | Bill image upload & camera input | **WORKING** | Native file picker supporting photo capture and gallery uploads. |
| | TNEB electricity bill extraction | **WORKING** | Extracts biller, consumer number, amount (₹840), and due date. |
| | Editable extracted fields | **WORKING** | Senior users can edit fields before proceeding to payment. |
| | Tamil read-aloud functionality | **WORKING** | Speaks out consumer number, amount, and due date. |
| **D. Scam Guardian** | Message input & threat analysis | **WORKING** | Heuristic scanner detecting OTP theft, power disconnection threats, links. |
| | SAFE / CAUTION / DANGER classification | **WORKING** | Color-coded badges with risk score (0-100) and clear Tamil advice. |
| | Family alert button | **WORKING** | Simulates instant scam alert SMS to saved family members. |
| **E. Payments** | Electricity bill payment workflow | **WORKING** | Displays biller, consumer name, purpose, and amount. |
| | Transaction risk verification | **WORKING** | Automated pre-check for verified biller and safe gateway. |
| | Explicit confirmation & cancel buttons | **WORKING** | Double-confirmation safeguards against accidental transfers. |
| | Sandbox payment simulation | **WORKING** | Generates unique simulated reference IDs; no real money debited. |
| **F. Reminders** | Create, edit, toggle, and delete | **WORKING** | Full CRUD with modal and inline editing. |
| | Category classification | **WORKING** | Categorizes into Medicine, Bill, Health, and Daily tasks. |
| | SQLite database persistence | **WORKING** | Persisted across application restarts. |
| **G. Learning & Practice** | 5 Scam-awareness interactive scenarios | **WORKING** | Covers power cuts, bank OTPs, lottery scams, and screen sharing. |
| | Instant scoring & Tamil explanations | **WORKING** | Audio explanations played for each question. |
| | Persistent score tracking | **WORKING** | Stored in SQLite `quiz_scores` table. |
| **H. Family & Settings** | Up to 3 trusted family contacts | **WORKING** | Strict senior simplicity constraint (enforced at API & UI). |
| | Contact management (Add / Delete) | **WORKING** | Add daughter, son, or doctor with one tap. |
| | Accessibility & consent toggles | **WORKING** | High contrast mode, audio confirmations, telemetry consent. |
| | Forget Everything (Privacy reset) | **WORKING** | Complete memory wipe and database reset button. |
| **I. SOS Emergency** | Visible red SOS button on all screens | **WORKING** | Prominent top bar emergency button. |
| | 5-Second countdown with cancel option | **WORKING** | Modal countdown preventing false alarms. |
| | Automated family dispatch alert | **WORKING** | Simulated SMS dispatch to all trusted contacts. |
| **J. Multi-Agent System** | 10 Modular Rule-based Agents | **WORKING** | Orchestrator, Voice, Document, Scam, Transaction, Personalisation, Memory, TaskExecution, Emergency, Learning. |
| | Collapsible Agent Activity Panel | **WORKING** | Real-time audit log of agent execution decisions and timestamps. |

---

## 🏗️ Architecture & Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Lucide Icons, Web Speech API.
- **Backend**: Python 3.11, FastAPI, Uvicorn, Pydantic, HTTPX.
- **Database**: SQLite3 (`backend/thunai.db`) with automatic schema initialization and seed data.

---

## 🚀 Quickstart & Setup Instructions

### 1. Start the Backend API
```powershell
cd backend
py -m uvicorn main:app --reload --port 8000
```
- API Base: `http://localhost:8000`
- Swagger Documentation: `http://localhost:8000/docs`

### 2. Start the Frontend Application
```powershell
cd frontend
npm run dev
```
- Open `http://localhost:5173` in **Google Chrome** or **Microsoft Edge** (for best Web Speech API Tamil support).

### 3. Run Automated Tests
```powershell
cd backend
py test_endpoints.py
```

---

## 🐳 Docker Deployment & Evaluation

The entire application is containerized with multi-stage production builds and Docker Compose:

### Run with Docker Compose
```bash
docker compose up --build
```

- **Frontend (Production Nginx)**: [http://localhost:3000](http://localhost:3000)
- **Backend API & Swagger Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **SQLite Database Persistence**: Mapped to named volume `thunai_db_data` at `/app/data`.
- **API Proxy**: In Docker, Nginx automatically proxies `/api/` calls directly to the FastAPI container.

---

## 🔒 Simulated Features & Disclaimers
1. **Bill Payments**: Operates in training simulation mode. No bank accounts or real funds are debited.
2. **Emergency SOS & Family Fraud Alerts**: Simulates SMS and call notifications without requiring paid external SMS gateway credentials.

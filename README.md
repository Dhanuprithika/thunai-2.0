# THUNAI 2.0 (துணை 2.0)
> **Tamil-First, Voice-Enabled Digital Independence and Safety Companion for Senior Citizens & Visually Impaired Individuals**

Built for rapid, accessible digital independence, THUNAI 2.0 empowers senior citizens, rural citizens, and individuals with limited digital literacy to safely navigate utility bills, detect fraudulent SMS/calls, manage daily medicine reminders, and trigger instant family SOS assistance through natural Tamil voice interactions.

---

## 🌟 Key Highlights & Essential Features

### 1. 👵🏽 Tamil-First & Accessible UI
- Warm yellow, white, and black high-contrast theme designed specifically for elder accessibility and visual impairment.
- Large legible fonts, high-contrast action buttons, and minimal touch hierarchy.

### 2. 🎙️ Persistent Voice Assistant (Web Speech API)
- Accessible on **every single screen**.
- Bilingual Tamil & Tamil-English voice recognition (`ta-IN`).
- Live speech-to-text transcript and voice response readout via Web SpeechSynthesis.
- Quick fallback text input for typing commands.

### 3. 📄 Document Reader (Electricity Bill Extraction)
- Simulates receipt and bill extraction (TANGEDCO / TNEB).
- Extracts consumer number, due date, billing tariff, and payable amount.
- Results are fully editable before proceeding to payment.

### 4. 🛡️ Scam Guardian (Fraud & Phishing Detection)
- Scans SMS messages for fake power disconnection threats, OTP requests, suspicious links/APKs, and lottery scams.
- Categorizes threats into **SAFE**, **CAUTION**, or **DANGER** with risk scores and plain Tamil explanations.

### 5. ⚡ Bill Payments Simulation
- Senior-friendly payment flow for utility bills with zero risk (clearly disclaimed simulation mode).
- Displays recipient name, purpose, and amount with mandatory explicit confirmation.

### 6. 💊 Reminders & Daily Tasks (SQLite Persistence)
- Track morning, afternoon, and night medicines and daily health activities.
- Instant toggle, delete, and addition synced to SQLite database.

### 7. 🎓 Learning & Practice (Senior Cyber Quiz)
- 5 interactive scam awareness scenarios educating elders on avoiding phishing, screen-sharing scams, and OTP fraud.

### 8. 👨‍👩‍👧 Family & Trusted Contacts (SOS System)
- Store up to 3 trusted family emergency contacts.
- One-touch emergency SOS button with a 5-second cancel countdown and simulated SMS alert dispatch.

### 9. 🤖 Modular Multi-Agent System & Activity Panel
A lightweight, 10-module multi-agent architecture with an interactive collapsible agent audit panel:
- `Orchestrator`: Central router logging all agent decisions.
- `VoiceAgent`: Speech intent classification.
- `DocumentAgent`: Bill parsing and structured extraction.
- `ScamGuardianAgent`: Phishing, OTP, and threat heuristics.
- `TransactionAgent`: Simulated bill settlement.
- `PersonalisationAgent`: High-contrast, speech rate, and font configurations.
- `MemoryAgent`: SQLite history retrieval and session state.
- `TaskExecutionAgent`: Reminders and task state management.
- `EmergencyAgent`: Multi-recipient emergency dispatch coordinator.
- `LearningAgent`: Senior digital literacy curriculum engine.

---

## 🏗️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Lucide Icons, Web Speech API.
- **Backend**: Python 3.11, FastAPI, Uvicorn, Pydantic.
- **Database**: SQLite3 (with automated schema generation and seed data).

---

## 🚀 Quickstart & Setup Instructions

### Prerequisites
- Node.js (v18+) & npm
- Python (v3.10+)

### 1. Start the Backend API
```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install fastapi uvicorn pydantic python-multipart

# Initialize database and start FastAPI server
uvicorn main:app --reload --port 8000
```
Backend API will be running at `http://localhost:8000`. API docs available at `http://localhost:8000/docs`.

### 2. Start the Frontend Application
```bash
# In a new terminal, navigate to frontend directory
cd frontend

# Install dependencies (if not already installed)
npm install

# Start Vite dev server
npm run dev
```
Open `http://localhost:5173` in Google Chrome or Microsoft Edge (recommended for Web Speech API Tamil support).

---

## 🔒 Simulated Features & Disclaimers
- **Bill Payments**: All transactions are executed in a sandbox simulation. No actual bank debit occurs.
- **SOS Alerts**: Dispatches simulated SMS and coordinates alerts to pre-saved trusted contact numbers.

---

## 👥 Hackathon Submission Details
- **Project Name**: THUNAI 2.0 (துணை 2.0)
- **License**: MIT

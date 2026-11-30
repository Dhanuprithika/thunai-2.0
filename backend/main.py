"""
THUNAI 2.0 - FastAPI REST API Application
Provides all endpoints for Agents, Reminders, Scam Guardian, Payments, Documents, SOS, and Settings.
"""
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict
import database
from agents import (
    Orchestrator,
    VoiceAgent,
    DocumentAgent,
    ScamGuardianAgent,
    TransactionAgent,
    PersonalisationAgent,
    MemoryAgent,
    TaskExecutionAgent,
    EmergencyAgent,
    LearningAgent
)

app = FastAPI(title="THUNAI 2.0 Backend", description="Tamil-First Senior Companion API")

# Setup CORS for Vite Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup():
    database.init_db()

# --- Request Models ---
class VoiceCommandReq(BaseModel):
    transcript: str

class ScamCheckReq(BaseModel):
    message: str

class ScamAlertReq(BaseModel):
    message: str
    verdict: str
    risk_score: int

class PaymentReq(BaseModel):
    biller: str
    consumer_no: str
    amount: float
    confirmed: bool

class ReminderCreateReq(BaseModel):
    title: str
    title_ta: Optional[str] = None
    time_str: str
    category: Optional[str] = "medicine"

class ReminderUpdateReq(BaseModel):
    title: str
    title_ta: Optional[str] = None
    time_str: str
    category: Optional[str] = "medicine"

class ContactCreateReq(BaseModel):
    name: str
    relationship: str
    phone: str
    is_primary: Optional[int] = 0

class ScoreSaveReq(BaseModel):
    score: int
    total: int

class SettingsUpdateReq(BaseModel):
    settings: Dict[str, str]

# --- Dashboard & Memory ---
@app.get("/api/dashboard")
def get_dashboard_summary():
    conn = database.get_connection()
    mem = MemoryAgent.get_recent_context(conn)
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM activity_logs ORDER BY id DESC LIMIT 5")
    recent_actions = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return {
        "welcome_ta": "வணக்கம்! நான் உங்கள் துணை (THUNAI). இன்று நான் உங்களுக்கு என்ன உதவி செய்ய வேண்டும்?",
        "welcome_en": "Welcome! I am THUNAI, your digital companion. How can I assist you today?",
        "memory": mem,
        "recent_activities": recent_actions,
        "unfinished_tasks": [r for r in mem.get("upcoming_reminders", []) if r.get("is_completed") == 0]
    }

# --- Voice Agent & Orchestrator ---
@app.post("/api/voice/process")
def process_voice(req: VoiceCommandReq):
    conn = database.get_connection()
    orch = Orchestrator(conn)
    result = orch.route_voice(req.transcript)
    conn.close()
    return result

# --- Document Agent ---
@app.post("/api/document/extract")
async def extract_document(
    file: Optional[UploadFile] = File(None),
    consumer_hint: Optional[str] = Form(None)
):
    conn = database.get_connection()
    orch = Orchestrator(conn)
    filename = file.filename if file else "uploaded_bill.jpg"
    result = orch.route_document(filename, consumer_hint or "")
    conn.close()
    return result

# --- Scam Guardian ---
@app.post("/api/scam/analyze")
def analyze_scam(req: ScamCheckReq):
    conn = database.get_connection()
    orch = Orchestrator(conn)
    result = orch.route_scam_check(req.message)
    conn.close()
    return result

@app.post("/api/scam/alert-family")
def alert_family_scam(req: ScamAlertReq):
    conn = database.get_connection()
    orch = Orchestrator(conn)
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM contacts")
    contacts = [dict(row) for row in cursor.fetchall()]
    orch.log_activity("ScamGuardianAgent", "Family Fraud Alert Sent", f"Alerted {len(contacts)} contacts about suspicious message (Risk: {req.risk_score}/100)")
    conn.close()
    return {
        "success": True,
        "notified_contacts": contacts,
        "message_ta": f"எச்சரிக்கை! உங்கள் குடும்பத்தினருக்கு ({len(contacts)} நபர்கள்) இந்த சந்தேகத்திற்கிடமான செய்தி பற்றிய அறிவிப்பு அனுப்பப்பட்டது.",
        "message_en": f"Family alert simulated to {len(contacts)} contacts."
    }

# --- Payments ---
@app.post("/api/payment/simulate")
def simulate_payment(req: PaymentReq):
    conn = database.get_connection()
    orch = Orchestrator(conn)
    result = orch.route_payment(req.biller, req.consumer_no, req.amount, req.confirmed)
    conn.close()
    return result

@app.get("/api/payment/history")
def get_payment_history():
    conn = database.get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM transactions ORDER BY id DESC LIMIT 10")
    txns = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return txns

# --- Reminders & Tasks ---
@app.get("/api/reminders")
def get_reminders():
    conn = database.get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM reminders ORDER BY is_completed ASC, id DESC")
    reminders = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return reminders

@app.post("/api/reminders")
def add_reminder(req: ReminderCreateReq):
    conn = database.get_connection()
    orch = Orchestrator(conn)
    res = TaskExecutionAgent.add_reminder(conn, req.title, req.title_ta or req.title, req.time_str, req.category)
    orch.log_activity("TaskExecutionAgent", "Created Reminder", f"Title: {req.title} at {req.time_str}")
    conn.close()
    return res

@app.put("/api/reminders/{reminder_id}")
def update_reminder(reminder_id: int, req: ReminderUpdateReq):
    conn = database.get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        UPDATE reminders 
        SET title = ?, title_ta = ?, time_str = ?, category = ?
        WHERE id = ?
    """, (req.title, req.title_ta or req.title, req.time_str, req.category, reminder_id))
    conn.commit()
    orch = Orchestrator(conn)
    orch.log_activity("TaskExecutionAgent", "Edited Reminder", f"ID: {reminder_id}, Title: {req.title}")
    conn.close()
    return {"success": True, "id": reminder_id}

@app.patch("/api/reminders/{reminder_id}/toggle")
def toggle_reminder(reminder_id: int):
    conn = database.get_connection()
    orch = Orchestrator(conn)
    res = TaskExecutionAgent.toggle_reminder(conn, reminder_id)
    orch.log_activity("TaskExecutionAgent", "Toggled Reminder", f"ID: {reminder_id}")
    conn.close()
    return res

@app.delete("/api/reminders/{reminder_id}")
def delete_reminder(reminder_id: int):
    conn = database.get_connection()
    orch = Orchestrator(conn)
    res = TaskExecutionAgent.delete_reminder(conn, reminder_id)
    orch.log_activity("TaskExecutionAgent", "Deleted Reminder", f"ID: {reminder_id}")
    conn.close()
    return res

# --- Learning & Practice ---
@app.get("/api/learning/questions")
def get_learning_quiz():
    return LearningAgent.get_curriculum()

@app.post("/api/learning/score")
def save_quiz_score(req: ScoreSaveReq):
    conn = database.get_connection()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO quiz_scores (score, total) VALUES (?, ?)", (req.score, req.total))
    conn.commit()
    orch = Orchestrator(conn)
    orch.log_activity("LearningAgent", "Completed Quiz", f"Score: {req.score}/{req.total}")
    conn.close()
    return {"success": True, "score": req.score, "total": req.total}

@app.get("/api/learning/score")
def get_latest_quiz_score():
    conn = database.get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM quiz_scores ORDER BY id DESC LIMIT 1")
    row = cursor.fetchone()
    conn.close()
    if row:
        return dict(row)
    return {"score": 0, "total": 5}

# --- Family & Settings ---
@app.get("/api/contacts")
def get_contacts():
    conn = database.get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM contacts ORDER BY is_primary DESC, id ASC")
    contacts = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return contacts

@app.post("/api/contacts")
def add_contact(req: ContactCreateReq):
    conn = database.get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM contacts")
    if cursor.fetchone()[0] >= 3:
        conn.close()
        raise HTTPException(status_code=400, detail="Maximum 3 trusted contacts allowed for senior simplicity.")
    
    cursor.execute("""
        INSERT INTO contacts (name, relationship, phone, is_primary)
        VALUES (?, ?, ?, ?)
    """, (req.name, req.relationship, req.phone, req.is_primary))
    conn.commit()
    new_id = cursor.lastrowid
    orch = Orchestrator(conn)
    orch.log_activity("MemoryAgent", "Added Trusted Contact", f"{req.name} ({req.relationship})")
    conn.close()
    return {"success": True, "id": new_id}

@app.delete("/api/contacts/{contact_id}")
def delete_contact(contact_id: int):
    conn = database.get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM contacts WHERE id = ?", (contact_id,))
    conn.commit()
    orch = Orchestrator(conn)
    orch.log_activity("MemoryAgent", "Deleted Contact", f"ID: {contact_id}")
    conn.close()
    return {"success": True, "id": contact_id}

@app.get("/api/settings")
def get_settings():
    conn = database.get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT key, value FROM settings")
    settings = {row["key"]: row["value"] for row in cursor.fetchall()}
    conn.close()
    return {
        "preferences": PersonalisationAgent.get_user_preferences(),
        "stored": settings
    }

@app.post("/api/settings")
def update_settings(req: SettingsUpdateReq):
    conn = database.get_connection()
    cursor = conn.cursor()
    for k, v in req.settings.items():
        cursor.execute("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", (k, str(v)))
    conn.commit()
    orch = Orchestrator(conn)
    orch.log_activity("PersonalisationAgent", "Updated Settings", f"{len(req.settings)} keys updated")
    conn.close()
    return {"success": True}

@app.post("/api/privacy/forget-everything")
def forget_everything():
    database.reset_all_data()
    return {
        "success": True,
        "message_ta": "அனைத்து செயல்பாடுகளும், நினைவகமும் அழிக்கப்பட்டு மீட்டமைக்கப்பட்டது.",
        "message_en": "All memories, logs, and activity records successfully wiped."
    }

# --- SOS Emergency ---
@app.post("/api/sos/trigger")
def trigger_sos():
    conn = database.get_connection()
    orch = Orchestrator(conn)
    result = orch.route_emergency()
    conn.close()
    return result

# --- Agent Activity Logs ---
@app.get("/api/agents/activity")
def get_agent_activity():
    conn = database.get_connection()
    orch = Orchestrator(conn)
    activities = orch.get_agent_activities(25)
    conn.close()
    return activities

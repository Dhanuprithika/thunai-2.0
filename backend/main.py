"""
THUNAI 2.0 - FastAPI REST API Application
Provides all endpoints for Agents, Reminders, Scam Guardian, Payments, Documents, SOS, and Settings.
"""
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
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

class ContactCreateReq(BaseModel):
    name: str
    relationship: str
    phone: str
    is_primary: Optional[int] = 0

# --- Dashboard & Memory ---
@app.get("/api/dashboard")
def get_dashboard_summary():
    conn = database.get_connection()
    mem = MemoryAgent.get_recent_context(conn)
    conn.close()
    return {
        "welcome_ta": "வணக்கம்! நான் உங்கள் துணை (THUNAI). இன்று நான் உங்களுக்கு என்ன உதவி செய்ய வேண்டும்?",
        "welcome_en": "Welcome! I am THUNAI, your digital companion. How can I assist you today?",
        "memory": mem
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
    conn.close()
    return {"success": True, "id": new_id}

@app.delete("/api/contacts/{contact_id}")
def delete_contact(contact_id: int):
    conn = database.get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM contacts WHERE id = ?", (contact_id,))
    conn.commit()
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
    activities = orch.get_agent_activities(20)
    conn.close()
    return activities

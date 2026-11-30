"""
THUNAI 2.0 - Multi-Agent Modules
Independent, rule-based, lightweight agents coordinating senior assistance.
"""
import re
import random
from datetime import datetime

class VoiceAgent:
    """Agent for parsing Tamil & Tamil-English voice transcripts and deciding user intent."""
    name = "VoiceAgent (குரல் முகவர்)"
    
    @staticmethod
    def process_voice_command(text: str) -> dict:
        t = text.lower().strip()
        
        # Check SOS / Emergency
        if any(w in t for w in ["காப்பாத்து", "உதவி", "ஆபத்து", "emergency", "sos", "help me", "doctor"]):
            return {
                "intent": "sos",
                "route": "/sos",
                "action": "trigger_sos",
                "spoken_response_ta": "அவசர உதவி தொடக்கம்! ஐந்து விநாடிகளில் உங்கள் குடும்பத்திற்கு செய்தி அனுப்பப்படும்.",
                "spoken_response_en": "Emergency triggered! Alerting your trusted contacts.",
                "confidence": 0.99
            }
            
        # Check EB / Bill payment / Document
        if any(w in t for w in ["மின் கட்டணம்", "eb bill", "tneb", "bill", "பில்", "பணம் செலுத்த", "pay"]):
            return {
                "intent": "payment",
                "route": "/payments",
                "action": "open_payment",
                "spoken_response_ta": "மின்சார கட்டண பக்கத்தை திறக்கிறேன். உங்கள் கட்டணத்தை சரிபார்த்து உறுதி செய்யவும்.",
                "spoken_response_en": "Opening electricity bill payment page.",
                "confidence": 0.95
            }
            
        # Check Reminders / Medicine
        if any(w in t for w in ["மாத்திரை", "மருந்து", "ஞாபகமூட்டல்", "reminder", "medicine", "tablet", "டாப்லெட்"]):
            return {
                "intent": "reminders",
                "route": "/reminders",
                "action": "open_reminders",
                "spoken_response_ta": "உங்கள் மருந்து மாத்திரை மற்றும் நினைவூட்டல் பட்டியல் இதோ.",
                "spoken_response_en": "Here are your medicine reminders and daily tasks.",
                "confidence": 0.94
            }
            
        # Check Scam / Fraud check
        if any(w in t for w in ["மோசடி", "ஸ்கேம்", "மெசேஜ்", "scam", "otp", "fraud", "sms", "பாதுகாப்பு"]):
            return {
                "intent": "scam_guardian",
                "route": "/scam-guardian",
                "action": "open_scam_checker",
                "spoken_response_ta": "மோசடி கண்டறியும் பக்கத்திற்கு செல்கிறோம். சந்தேகத்திற்குரிய செய்தியை இங்கே உள்ளிடவும்.",
                "spoken_response_en": "Opening Scam Guardian. Check your SMS or message here.",
                "confidence": 0.95
            }
            
        # Check Document Reader
        if any(w in t for w in ["பில் படிக்க", "ஆவணம்", "document", "photo", "scan", "ரசீது", "படி"]):
            return {
                "intent": "document_reader",
                "route": "/document-reader",
                "action": "open_document_reader",
                "spoken_response_ta": "ஆவண வாசிப்பான் பக்கம் தயார். உங்கள் மின் கட்டண ரசீதை பதிவேற்றவும்.",
                "spoken_response_en": "Opening Document Reader. Please upload your bill photo.",
                "confidence": 0.92
            }

        # Check Learning / Quiz
        if any(w in t for w in ["பயிற்சி", "கற்றுக்கொள்ள", "quiz", "practice", "learn", "கேள்வி"]):
            return {
                "intent": "learning",
                "route": "/learning",
                "action": "open_learning",
                "spoken_response_ta": "டிஜிட்டல் விழிப்புணர்வு பயிற்சி பக்கத்தை திறக்கிறேன்.",
                "spoken_response_en": "Opening Learning & Scam Awareness practice.",
                "confidence": 0.90
            }

        # Check Family / Contacts
        if any(w in t for w in ["குடும்பம்", "தொடர்பு", "family", "contacts", "settings", "அமைப்புகள்"]):
            return {
                "intent": "settings",
                "route": "/settings",
                "action": "open_settings",
                "spoken_response_ta": "குடும்ப உறுப்பினர்கள் மற்றும் அமைப்புகள் பக்கம் இதோ.",
                "spoken_response_en": "Opening Family & Settings.",
                "confidence": 0.90
            }

        # Dashboard / Home
        if any(w in t for w in ["முகப்பு", "ஹோம்", "home", "dashboard"]):
            return {
                "intent": "dashboard",
                "route": "/dashboard",
                "action": "open_dashboard",
                "spoken_response_ta": "முகப்பு பக்கத்திற்கு வந்துள்ளோம். நான் உங்களுக்கு எவ்வாறு உதவ வேண்டும்?",
                "spoken_response_en": "Welcome back to Home. How can I help you?",
                "confidence": 0.90
            }

        # General friendly greeting / conversational fallback
        return {
            "intent": "general_help",
            "route": None,
            "action": "assist",
            "spoken_response_ta": f"வணக்கம்! நீங்கள் '{text}' என்று கூறினீர்கள். பில் கட்டணம், மாத்திரை நினைவூட்டல் அல்லது மோசடி சோதனை செய்ய நான் தயார்.",
            "spoken_response_en": f"You said: '{text}'. I can help with bill payments, medicine reminders, or scam checks.",
            "confidence": 0.75
        }


class DocumentAgent:
    """Agent for extracting and structuring utility bill documents (e.g. TNEB EB bills)."""
    name = "DocumentAgent (ஆவண பகுப்பாய்வாளர்)"

    @staticmethod
    def extract_bill_data(filename: str = "", text_hint: str = "") -> dict:
        # Rule-based OCR & Document parsing simulation with Tamil Nadu context
        bill_profiles = [
            {
                "biller": "TANGEDCO (Tamil Nadu Electricity Board)",
                "biller_ta": "தமிழ்நாடு மின் உற்பத்தி மற்றும் பகிர்மான கழகம்",
                "consumer_no": "04-230-019-892",
                "consumer_name": "R. Swaminathan (சுவாமிநாதன்)",
                "amount": 840.00,
                "due_date": "2026-12-10",
                "units_consumed": 240,
                "tariff": "Domestic LT-1A",
                "status": "UNPAID",
                "confidence": 0.96
            },
            {
                "biller": "TANGEDCO (TNEB)",
                "biller_ta": "தமிழ்நாடு மின் வாரியம் (TNEB)",
                "consumer_no": "07-105-004-331",
                "consumer_name": "M. Dhanalakshmi (தனலட்சுமி)",
                "amount": 1250.00,
                "due_date": "2026-12-14",
                "units_consumed": 380,
                "tariff": "Domestic LT-1A",
                "status": "UNPAID",
                "confidence": 0.94
            }
        ]
        
        # Pick or customize based on hint
        bill = bill_profiles[0] if "04" in text_hint or not text_hint else bill_profiles[1]
        return {
            "success": True,
            "agent": "DocumentAgent",
            "extracted_data": bill,
            "message_ta": f"மின் கட்டணம் ₹{bill['amount']:.2f} மற்றும் நுகர்வோர் எண் {bill['consumer_no']} வெற்றிகரமாக படிக்கப்பட்டது.",
            "message_en": f"Extracted Bill Amount ₹{bill['amount']:.2f} due on {bill['due_date']}."
        }


class ScamGuardianAgent:
    """Agent for scanning SMS / WhatsApp messages for fraud, OTP theft, fake KYC, and links."""
    name = "ScamGuardianAgent (மோசடி பாதுகாப்பு முகவர்)"

    @staticmethod
    def analyze_message(message: str) -> dict:
        text = message.lower().strip()
        reasons = []
        severity = "SAFE"
        risk_score = 10
        
        # Rule 1: OTP or PIN request
        if re.search(r"\b(otp|one time password|pin|cvv|கடவுச்சொல்|ஓடிபி)\b", text):
            severity = "DANGER"
            risk_score += 45
            reasons.append("Never share OTP or PIN. Bank or TNEB officials never ask for OTP (வங்கி அதிகாரிகள் ஒருபோதும் OTP கேட்க மாட்டார்கள்).")

        # Rule 2: Fake Electricity / Disconnection threats (Very common scam in Tamil Nadu)
        if re.search(r"\b(tneb|power cut|disconnect|current cut|மின்சாரம் துண்டிக்கப்படும்|eb bill update)\b", text):
            risk_score += 40
            severity = "DANGER"
            reasons.append("Urgent power disconnection alert detected. This is a notorious cybercrime scam targeting senior citizens (மின்சாரம் துண்டிக்கப்படும் என்று மிரட்டும் போலியான செய்தி).")

        # Rule 3: Suspicious link / APK / Shortened URLs
        if re.search(r"(http://|https://|bit\.ly|tinyurl|apk|\.xyz|\.top|wa\.me)", text):
            risk_score += 30
            if severity != "DANGER":
                severity = "CAUTION"
            reasons.append("Contains unverified web link or APK download link. Do not click unknown links (தெரியாத இணையதள இணைப்புகளை கிளிக் செய்ய வேண்டாம்).")

        # Rule 4: Lottery, Prize, KYC suspension
        if re.search(r"\b(won|prize|lottery|lakh|crore|kyc suspended|pan update|பரிசு|ரூபாய்)\b", text):
            risk_score += 35
            severity = "DANGER" if risk_score >= 60 else "CAUTION"
            reasons.append("Lottery or urgent KYC suspension threat detected. Standard phishing tactic (பரிசு அல்லது அவசர KYC மிரட்டல் கண்டறியப்பட்டுள்ளது).")

        # Rule 5: Call this unknown officer mobile number
        if re.search(r"call\s*(now|immediately|\+91|[6-9]\d{9})", text):
            reasons.append("Urges you to immediately dial an unofficial personal mobile number (அதிகாரப்பூர்வமற்ற எண்ணை அவசரமாக அழைக்க கூறுகிறது).")

        # Final verdict formatting
        if not reasons:
            severity = "SAFE"
            risk_score = 5
            reasons.append("No immediate signs of phishing, OTP solicitation, or malicious links found (எந்தவிதமான மோசடி அறிகுறிகளும் இல்லை).")
        else:
            risk_score = min(risk_score, 99)

        guidance_ta = (
            "ஆபத்து! இந்த செய்தியை நம்பாதீர்கள், OTP பகிராதீர்கள், லிங்க்கை தொடாதீர்கள்."
            if severity == "DANGER" else
            "எச்சரிக்கை! கவனமாக சரிபார்க்கவும், குடும்பத்தாரிடம் கேட்கவும்."
            if severity == "CAUTION" else
            "பாதுகாப்பானது. எந்தவித மோசடி அச்சுறுத்தலும் தென்படவில்லை."
        )

        return {
            "verdict": severity,
            "risk_score": risk_score,
            "reasons": reasons,
            "guidance_ta": guidance_ta,
            "analyzed_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }


class TransactionAgent:
    """Agent for safe, voice-confirmed bill payment simulation."""
    name = "TransactionAgent (பரிவர்த்தனை முகவர்)"

    @staticmethod
    def simulate_payment(biller: str, consumer_no: str, amount: float, confirmed: bool) -> dict:
        if not confirmed:
            return {
                "success": False,
                "status": "AWAITING_CONFIRMATION",
                "message_ta": f"{biller} கட்டணம் ₹{amount:.2f} செலுத்த உங்கள் அனுமதி தேவை.",
                "message_en": f"Confirmation required to pay ₹{amount:.2f} to {biller}."
            }
            
        ref_id = f"THUNAI-SIM-{random.randint(100000, 999999)}"
        return {
            "success": True,
            "status": "COMPLETED",
            "reference_id": ref_id,
            "amount": amount,
            "biller": biller,
            "consumer_no": consumer_no,
            "simulated": True,
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "message_ta": f"₹{amount:.2f} மின் கட்டணம் மாதிரி முறையில் வெற்றிகரமாக செலுத்தப்பட்டது. ரசீது எண்: {ref_id}. (உண்மையான பணம் கழிக்கப்படவில்லை).",
            "message_en": f"Payment of ₹{amount:.2f} completed in simulation mode. Ref: {ref_id}. (No real money transferred)."
        }


class PersonalisationAgent:
    """Agent for senior accessibility (high contrast, font size, voice speed)."""
    name = "PersonalisationAgent (தனிப்பயனாக்க முகவர்)"

    @staticmethod
    def get_user_preferences() -> dict:
        return {
            "font_size": "large",
            "contrast_mode": "warm_yellow",
            "speech_rate": 0.85,
            "language": "ta-IN",
            "voice_gender": "female",
            "simplified_ui": True
        }


class MemoryAgent:
    """Agent for managing session memory, recent actions, and user context."""
    name = "MemoryAgent (நினைவக முகவர்)"

    @staticmethod
    def get_recent_context(db_conn) -> dict:
        cursor = db_conn.cursor()
        cursor.execute("SELECT * FROM reminders WHERE is_completed = 0 ORDER BY id ASC LIMIT 3")
        upcoming_reminders = [dict(row) for row in cursor.fetchall()]
        
        cursor.execute("SELECT * FROM transactions ORDER BY id DESC LIMIT 2")
        recent_txns = [dict(row) for row in cursor.fetchall()]

        cursor.execute("SELECT * FROM contacts WHERE is_primary = 1 LIMIT 1")
        primary_contact = dict(cursor.fetchone() or {})

        return {
            "upcoming_reminders": upcoming_reminders,
            "recent_transactions": recent_txns,
            "primary_contact": primary_contact,
            "senior_mode": True
        }


class TaskExecutionAgent:
    """Agent for executing task operations like adding reminders or completing tasks."""
    name = "TaskExecutionAgent (செயல்பாட்டு முகவர்)"

    @staticmethod
    def add_reminder(db_conn, title: str, title_ta: str, time_str: str, category: str = "medicine") -> dict:
        cursor = db_conn.cursor()
        cursor.execute("""
            INSERT INTO reminders (title, title_ta, time_str, category, is_completed)
            VALUES (?, ?, ?, ?, 0)
        """, (title, title_ta or title, time_str, category))
        db_conn.commit()
        new_id = cursor.lastrowid
        return {
            "success": True,
            "id": new_id,
            "message_ta": f"நினைவூட்டல் '{title_ta or title}' சேர்க்கப்பட்டது.",
            "message_en": f"Reminder '{title}' created for {time_str}."
        }

    @staticmethod
    def toggle_reminder(db_conn, reminder_id: int) -> dict:
        cursor = db_conn.cursor()
        cursor.execute("SELECT is_completed FROM reminders WHERE id = ?", (reminder_id,))
        row = cursor.fetchone()
        if not row:
            return {"success": False, "error": "Not found"}
        new_status = 0 if row["is_completed"] == 1 else 1
        cursor.execute("UPDATE reminders SET is_completed = ? WHERE id = ?", (new_status, reminder_id))
        db_conn.commit()
        return {"success": True, "id": reminder_id, "is_completed": new_status}

    @staticmethod
    def delete_reminder(db_conn, reminder_id: int) -> dict:
        cursor = db_conn.cursor()
        cursor.execute("DELETE FROM reminders WHERE id = ?", (reminder_id,))
        db_conn.commit()
        return {"success": True, "id": reminder_id}


class EmergencyAgent:
    """Agent for SOS countdown, simulated emergency phone call & SMS alert dispatch."""
    name = "EmergencyAgent (அவசர கால முகவர்)"

    @staticmethod
    def dispatch_emergency(contacts: list) -> dict:
        alert_timestamp = datetime.now().strftime("%I:%M %p, %d %b %Y")
        dispatched_recipients = []
        for c in contacts:
            dispatched_recipients.append({
                "name": c.get("name"),
                "phone": c.get("phone"),
                "status": "SENT_SIMULATED",
                "message": f"🚨 அவசர உதவி தேவை! THUNAI 2.0 SOS Alert triggered at {alert_timestamp}. Location: Home (Chennai). Please check immediately!"
            })

        return {
            "status": "EMERGENCY_DISPATCHED",
            "alert_time": alert_timestamp,
            "recipients": dispatched_recipients,
            "spoken_ta": "உங்கள் அவசர எச்சரிக்கை செய்தி குடும்பத்தினருக்கு அனுப்பப்பட்டது. அமைதியாக இருங்கள், உதவி விரைந்து வருகிறது.",
            "spoken_en": "Emergency alert sent to all trusted contacts. Stay calm, help is on the way."
        }


class LearningAgent:
    """Agent for senior digital literacy quiz & scam awareness practice."""
    name = "LearningAgent (கற்றல் முகவர்)"

    @staticmethod
    def get_curriculum() -> list:
        return [
            {
                "id": 1,
                "question_ta": "மின்சார வாரியத்தில் இருந்து SMS வந்துள்ளது: 'பில் கட்டவில்லை என்றால் இன்றிரவு 9 மணிக்கு மின்சாரம் துண்டிக்கப்படும். உடனே இந்த எண்ணை அழைக்கவும்'. நீங்கள் என்ன செய்ய வேண்டும்?",
                "question_en": "You received an SMS: 'Power will be disconnected at 9 PM. Call this number immediately.' What should you do?",
                "options": [
                    {"text_ta": "அவசரமாக அந்த எண்ணை அழைத்து பணம் செலுத்த வேண்டும்", "text_en": "Call the number immediately and pay", "correct": False},
                    {"text_ta": "செய்தியை புறக்கணித்து, TANGEDCO அதிகாரப்பூர்வ செயலியில் அல்லது குடும்பத்தாரிடம் சரிபார்க்க வேண்டும்", "text_en": "Ignore message, verify on official app or ask family", "correct": True},
                    {"text_ta": "அவர்கள் கேட்கும் OTP-ஐ உடனடியாக பகிர வேண்டும்", "text_en": "Share the requested OTP", "correct": False}
                ],
                "explanation_ta": "சரியான பதில்! மின்சார வாரியம் தனிப்பட்ட மொபைல் எண்களில் இருந்து மிரட்டல் SMS அனுப்பாது. இது ஒரு பிரபலமான சைபர் மோசடி.",
                "explanation_en": "Correct! TNEB never sends threat SMS from personal mobile numbers asking you to call."
            },
            {
                "id": 2,
                "question_ta": "வங்கி அதிகாரி பேசுவதாக கூறி உங்கள் ATM கார்டின் PIN அல்லது OTP கேட்டால் கொடுக்கலாமா?",
                "question_en": "If someone claiming to be a bank officer calls and asks for your OTP or ATM PIN, should you share it?",
                "options": [
                    {"text_ta": "ஆம், வங்கி அதிகாரி தானே கேட்கிறார்", "text_en": "Yes, since he is a bank manager", "correct": False},
                    {"text_ta": "ஒருபோதும் OTP அல்லது PIN எண்ணை யாருடனும் பகிரக்கூடாது", "text_en": "Never share OTP or PIN with anyone", "correct": True},
                    {"text_ta": "அவர் உதவி செய்வதாக கூறினால் மட்டும் கொடுக்கலாம்", "text_en": "Only if he offers to help solve an issue", "correct": False}
                ],
                "explanation_ta": "வங்கி ஊழியர்கள் ஒருபோதும் உங்கள் ரகசிய OTP அல்லது PIN எண்ணை கேட்க மாட்டார்கள்.",
                "explanation_en": "Bank employees never ask for secret OTP or PIN."
            },
            {
                "id": 3,
                "question_ta": "வாட்ஸ்அப்பில் 'உங்களுக்கு ₹25 லட்சம் பரிசு விழுந்துள்ளது, இந்த லிங்கை கிளிக் செய்யவும்' என்று செய்தி வந்தால் என்ன செய்வீர்கள்?",
                "question_en": "If you receive a WhatsApp message stating 'You won ₹25 Lakhs, click link to claim', what should you do?",
                "options": [
                    {"text_ta": "உடனே லிங்கை கிளிக் செய்து வங்கிக் கணக்கு விபரம் தர வேண்டும்", "text_en": "Click the link and fill bank details", "correct": False},
                    {"text_ta": "செய்தியை நீக்கிவிட்டு (Delete) யாரையும் நம்பாமல் இருக்க வேண்டும்", "text_en": "Delete message immediately and ignore", "correct": True},
                    {"text_ta": "நண்பர்களுக்கு பார்வர்ட் செய்ய வேண்டும்", "text_en": "Forward to friends", "correct": False}
                ],
                "explanation_ta": "பங்கேற்காத எந்த போட்டியிலும் பரிசு விழாது. இது பணத்தை திருடும் போலி மோசடி.",
                "explanation_en": "You cannot win a lottery you never bought tickets for. Always delete such scam messages."
            },
            {
                "id": 4,
                "question_ta": "உங்கள் மொபைலில் தெரியாத நபர் 'AnyDesk' அல்லது 'TeamViewer' செயலியை பதிவிறக்கம் செய்ய சொன்னால் செய்யலாமா?",
                "question_en": "If a stranger instructs you to install 'AnyDesk' or 'QuickSupport' app, should you do it?",
                "options": [
                    {"text_ta": "கூடாது! இந்த செயலிகள் மூலம் உங்கள் மொபைலை அவர்கள் திருட முடியும்", "text_en": "No! These apps give them remote control of your phone", "correct": True},
                    {"text_ta": "ஆம், மொபைல் பழுது பார்க்க சொல்லலாம்", "text_en": "Yes, if they offer to fix your mobile", "correct": False}
                ],
                "explanation_ta": "ஸ்கிரீன் ஷேரிங் செயலிகள் மூலம் உங்கள் வங்கி விபரங்கள் திருடப்படலாம்.",
                "explanation_en": "Screen sharing apps let fraudsters view your screen and steal credentials."
            },
            {
                "id": 5,
                "question_ta": "ஆன்லைன் கட்டணம் செலுத்தும்போது THUNAI உங்களுக்கு எவ்வாறு பாதுகாப்பாக உதவுகிறது?",
                "question_en": "How does THUNAI assist senior citizens safely during digital payments?",
                "options": [
                    {"text_ta": "தானாகவே உங்கள் பணத்தை எடுத்துக்கொள்ளும்", "text_en": "It automatically debits your balance", "correct": False},
                    {"text_ta": "பெரிய எழுத்துக்களில் காட்டி, உங்கள் குரல் அல்லது தொடுதல் உறுதிக்குப் பிறகே செயல்படும்", "text_en": "Shows large clear amounts and requires explicit confirmation", "correct": True}
                ],
                "explanation_ta": "THUNAI எப்போதுமே பெரிய எழுத்துக்களில் விபரங்களை காட்டி உங்களிடம் உறுதி கேட்ட பின்னரே பாதுகாப்பாக செயல்படும்.",
                "explanation_en": "THUNAI verifies recipient and amount clearly before asking for explicit confirmation."
            }
        ]


class Orchestrator:
    """
    Central Multi-Agent Orchestrator.
    Routes user prompts or system events to the right specialist agent and logs activity.
    """
    def __init__(self, db_conn):
        self.db_conn = db_conn

    def log_activity(self, agent_name: str, action: str, details: str):
        try:
            cursor = self.db_conn.cursor()
            cursor.execute("""
                INSERT INTO activity_logs (agent_name, action, details)
                VALUES (?, ?, ?)
            """, (agent_name, action, details))
            self.db_conn.commit()
        except Exception as e:
            print("Failed to log activity:", e)

    def route_voice(self, transcript: str) -> dict:
        self.log_activity("Orchestrator", "Routing Voice Intent", f"Input: '{transcript}'")
        res = VoiceAgent.process_voice_command(transcript)
        self.log_activity(VoiceAgent.name, "Intent Recognized", f"Intent: {res['intent']}, Confidence: {res['confidence']}")
        return res

    def route_document(self, filename: str, hint: str) -> dict:
        self.log_activity("Orchestrator", "Routing to DocumentAgent", f"File: {filename}")
        doc = DocumentAgent.extract_bill_data(filename, hint)
        self.log_activity(DocumentAgent.name, "Bill Extracted", f"Amount: ₹{doc['extracted_data']['amount']}")
        return doc

    def route_scam_check(self, text: str) -> dict:
        self.log_activity("Orchestrator", "Routing to ScamGuardianAgent", f"Analyzing length {len(text)}")
        analysis = ScamGuardianAgent.analyze_message(text)
        self.log_activity(ScamGuardianAgent.name, f"Verdict: {analysis['verdict']}", f"Risk Score: {analysis['risk_score']}")
        return analysis

    def route_payment(self, biller: str, consumer_no: str, amount: float, confirmed: bool) -> dict:
        self.log_activity("Orchestrator", "Routing to TransactionAgent", f"Target: {biller}, Amount: {amount}")
        res = TransactionAgent.simulate_payment(biller, consumer_no, amount, confirmed)
        if res.get("success"):
            cursor = self.db_conn.cursor()
            cursor.execute("""
                INSERT INTO transactions (service_type, consumer_no, biller_name, amount, status, reference_id)
                VALUES (?, ?, ?, ?, ?, ?)
            """, ("Electricity (EB)", consumer_no, biller, amount, "COMPLETED", res["reference_id"]))
            self.db_conn.commit()
            self.log_activity(TransactionAgent.name, "Payment Simulated", f"Ref: {res['reference_id']}")
        return res

    def route_emergency(self) -> dict:
        cursor = self.db_conn.cursor()
        cursor.execute("SELECT * FROM contacts")
        contacts = [dict(row) for row in cursor.fetchall()]
        self.log_activity("Orchestrator", "EMERGENCY TRIGGERED", f"Notifying {len(contacts)} contacts")
        res = EmergencyAgent.dispatch_emergency(contacts)
        self.log_activity(EmergencyAgent.name, "Alert Dispatched", f"Dispatched to {len(res['recipients'])} recipients")
        return res

    def get_agent_activities(self, limit: int = 20) -> list:
        cursor = self.db_conn.cursor()
        cursor.execute("SELECT * FROM activity_logs ORDER BY id DESC LIMIT ?", (limit,))
        return [dict(row) for row in cursor.fetchall()]

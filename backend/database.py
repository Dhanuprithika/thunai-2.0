"""
THUNAI 2.0 - SQLite Database Layer
Stores reminders, transactions, scam logs, and contacts with seed demo data.
"""
import sqlite3
import os

DB_PATH = os.environ.get("DB_PATH", os.path.join(os.path.dirname(os.path.abspath(__file__)), "thunai.db"))

def get_connection():
    # Ensure directory exists if custom path provided
    db_dir = os.path.dirname(DB_PATH)
    if db_dir and not os.path.exists(db_dir):
        os.makedirs(db_dir, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    
    # Reminders table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS reminders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        title_ta TEXT,
        time_str TEXT NOT NULL,
        category TEXT DEFAULT 'medicine',
        is_completed INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    # Contacts table (Up to 3 trusted contacts)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        relationship TEXT NOT NULL,
        phone TEXT NOT NULL,
        is_primary INTEGER DEFAULT 0
    )
    """)
    
    # Transactions table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        service_type TEXT NOT NULL,
        consumer_no TEXT,
        biller_name TEXT NOT NULL,
        amount REAL NOT NULL,
        status TEXT DEFAULT 'COMPLETED',
        reference_id TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    # Activity Log table (for collapsible agent panel and audit)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        agent_name TEXT NOT NULL,
        action TEXT NOT NULL,
        details TEXT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    # Settings table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
    )
    """)

    # Quiz Score table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS quiz_scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        score INTEGER NOT NULL,
        total INTEGER NOT NULL,
        completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Seed Initial Data if empty
    cursor.execute("SELECT COUNT(*) FROM contacts")
    if cursor.fetchone()[0] == 0:
        cursor.executemany("""
        INSERT INTO contacts (name, relationship, phone, is_primary) VALUES (?, ?, ?, ?)
        """, [
            ("Kavitha (கவிதா)", "Daughter (மகள்)", "+91 98765 43210", 1),
            ("Suresh (சுரேஷ்)", "Son (மகன்)", "+91 98410 12345", 0),
            ("Dr. Rajesh (டாக்டர் ராஜேஷ்)", "Family Doctor", "+91 94440 98765", 0)
        ])
        
    cursor.execute("SELECT COUNT(*) FROM reminders")
    if cursor.fetchone()[0] == 0:
        cursor.executemany("""
        INSERT INTO reminders (title, title_ta, time_str, category, is_completed) VALUES (?, ?, ?, ?, ?)
        """, [
            ("Morning Blood Pressure Tablet", "காலை ரத்த அழுத்த மாத்திரை (BP Tablet)", "08:30 AM", "medicine", 1),
            ("Afternoon Sugar Tablet", "மதிய சர்க்கரை மாத்திரை", "01:30 PM", "medicine", 0),
            ("Pay TANGEDCO Electricity Bill", "மின்சார கட்டணம் (EB Bill) செலுத்தவும்", "05:00 PM", "bill", 0),
            ("Evening Walking - 15 Mins", "மாலை நடைப்பயிற்சி (15 நிமிடங்கள்)", "06:30 PM", "health", 0)
        ])

    cursor.execute("SELECT COUNT(*) FROM transactions")
    if cursor.fetchone()[0] == 0:
        cursor.executemany("""
        INSERT INTO transactions (service_type, consumer_no, biller_name, amount, status, reference_id) VALUES (?, ?, ?, ?, ?, ?)
        """, [
            ("Electricity (EB)", "04-230-019-892", "TANGEDCO Tamil Nadu", 840.00, "COMPLETED", "TXN-TNEB-849201"),
            ("Water Supply", "CHN-METRO-4412", "CMWSSB Chennai", 180.00, "COMPLETED", "TXN-WAT-391024")
        ])

    # Default settings
    cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('language', 'ta')")
    cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('speech_rate', '0.9')")
    cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('high_contrast', 'true')")
    cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('consent_telemetry', 'false')")
    cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('voice_confirmation', 'true')")

    conn.commit()
    conn.close()

def reset_all_data():
    """Forget Everything / Privacy Reset functionality."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM reminders")
    cursor.execute("DELETE FROM transactions")
    cursor.execute("DELETE FROM activity_logs")
    cursor.execute("DELETE FROM quiz_scores")
    conn.commit()
    conn.close()
    init_db()

if __name__ == "__main__":
    init_db()
    print("Database initialized successfully at:", DB_PATH)

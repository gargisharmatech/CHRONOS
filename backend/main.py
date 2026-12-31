from turtle import reset

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from dotenv import load_dotenv
load_dotenv()
import uuid
import main
import os
import time
import uuid
from copy import deepcopy
from typing import Dict, List, Optional
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
try:
    from google import genai
except ImportError:
    genai = None
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from dotenv import load_dotenv
load_dotenv()
import os
import time
from copy import deepcopy
from typing import Dict, List, Optional
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
try:
    from google import genai
except ImportError:
    genai = None

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
gemini_client = genai.Client(api_key=GEMINI_API_KEY) if (genai and GEMINI_API_KEY) else None

app = FastAPI(title="CHRONOS Multiverse Cyber Defense")
# Serve images from the assets folder
ASSET_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Clean Shadow Snapshot (Never modified directly)
# Clean Shadow Snapshot (Never modified directly)
CLEAN_SNAPSHOT: Dict[str, str] = {
    "Exam_Papers_2026.pdf": (
        "CONFIDENTIAL - B.Tech Final Exam Paper (CS-401: Network Security)\n"
        "Max Marks: 100 | Time: 3 Hours | IGDTUW Examination Cell\n"
        "------------------------------------------------------------\n"
        "Q1. Explain Reverse Proxy Defense and Zero-Trust Microsegmentation.\n"
        "Q2. How do Shadow Snapshots guarantee zero data loss during ransomware?\n"
        "Q3. Analyze behavioral anomaly detection for rapid file exfiltration."
    ),
    "Student_Records.csv": (
        "ID,Name,GPA,Phone,Department,Status\n"
        "101,Aarav Sharma,9.2,9876543210,CSE,Active\n"
        "102,Tina Verma,9.5,9123456789,IT,Active\n"
        "103,Rohan Mehta,8.8,9811044210,ECE,Active\n"
        "104,Ananya Iyer,9.6,9811088321,CSE-AI,Active"
    ),
    "Admin_Passwords.txt": (
        "ROOT_DB_PASS=Prod@Chronos#2026\n"
        "CAMPUS_WIFI_MASTER=IGDTUW_Admin_99\n"
        "EXAM_PORTAL_SSH=sysop@10.0.14.50 / VaultKey#881\n"
        "SHADOW_BACKUP_TOKEN=shd_live_99481a7f2c"
    ),
    "Staff_Salaries.xlsx": (
        "EmpID,Name,Department,Salary\n"
        "T01,Prof. Rahul,CSE,145000\n"
        "T02,Dr. Meera,IT,160000\n"
        "T03,Dr. R. K. Malhotra,Dean Academics,245000\n"
        "T04,Vikram Singh,System Admin,88500"
    ),
    "Student_Marks.csv": (
        "RollNo,Subject,Marks,Grade\n"
        "202601,CyberSecurity,94,A+\n"
        "202602,AI_ML,91,A+\n"
        "202603,Distributed_Systems,84,A\n"
        "202604,Cloud_Computing,88,A"
    ),
    "My_Marks.csv": (
        "Subject,MidSem,EndSem,Grade\n"
        "Algorithms,28,65,A+\n"
        "Networks,27,62,A\n"
        "Operating_Systems,26,60,A\n"
        "Database_Systems,29,66,A+"
    ),
    "Study_Notes.pdf": (
        "Unit 1 Notes: Moving Target Defense (MTD) shifts attack surfaces dynamically.\n"
        "Unit 2 Notes: High-Interaction Honeypots mirror real servers to trap intruders.\n"
        "Unit 3 Notes: Immutable Shadow Copies restore modified files in <10ms."
    ),
    "Timetable.pdf": (
        "Mon: 10AM Cybersecurity Lab (Lab C-3)\n"
        "Tue: 2PM Distributed Systems (Room LH-204)\n"
        "Thu: 11AM Moving Target Defense Seminar (Auditorium)\n"
        "Fri: 3PM Cloud Security Project Review"
    ),
}


# Live Universe A storage
universe_a_files: Dict[str, str] = deepcopy(CLEAN_SNAPSHOT)
universe_a_status: str = "SAFE"

# Tracking users, click timestamps, alerts, and spy logs
users: Dict[str, dict] = {}
action_timestamps: Dict[str, List[float]] = {}
active_sessions: Dict[str, str] = {}
ai_alerts: List[str] = ["System initialized. Universe A protected and monitoring active."]
hacker_logs: List[str] = []


class LoginRequest(BaseModel):
    username: str
    session_id: str | None = None
    browser: str | None = "Unknown Browser"
    operating_system: str | None = "Unknown OS"
class FileActionRequest(BaseModel):
    username: str
    session_id: str
    action: str
    filename: str
    new_name: Optional[str] = None


class SimulateRequest(BaseModel):
    mode: str  # "normal", "theft", or "ransomware"


def generate_fake_decoy(filename: str, action: str) -> str:
    if gemini_client:
        try:
            prompt = (
                f"You are an AI honeypot trap pretending to be a vulnerable college server. "
                f"An attacker just performed '{action}' on '{filename}'. "
                f"Generate 4 lines of realistic-looking FAKE dummy data/credentials for this file so the hacker stays fooled."
            )
            resp = gemini_client.models.generate_content(model="gemini-2.5-flash", contents=prompt)
            if resp and resp.text:
                return resp.text.strip()
        except Exception:
            pass


    # Instant realistic fallback if no API key is set
    fake_bank = {
        "Admin_Passwords.txt": "ROOT_DB_PASS=Decoy_Trap_9912\nBACKUP_KEY=Fake_HoneyToken_XYZ_007\nADMIN_PIN=482910",
        "Student_Records.csv": "ID,Name,GPA,Phone\n991,Dummy User A,8.1,0000011111\n992,Decoy Student B,7.9,0000022222",
        "Staff_Salaries.xlsx": "EmpID,Name,Department,Salary\nD01,Ghost Admin,Sandbox,999999\nD02,Trap Bot,Decoy,888888",
        "Exam_Papers_2026.pdf": "DECOY PAPER - Q1. What is the airspeed velocity of an unladen swallow? (Trap File)",
    }
    return fake_bank.get(
        filename,
        f"[UNIVERSE B DECOY DATA] Fake mirror content generated for {filename} ({action} intercepted).",
    )


def ensure_user(
    username: str,
    session_id: str,
    browser: str = "Unknown Browser",
    operating_system: str = "Unknown OS"
):
    if session_id not in users:
        users[session_id] = {
            "username": username,
            "session_id": session_id,
            "browser": browser,
            "operating_system": operating_system,
            "universe": "A",
            "status": "safe"
        }
        action_timestamps[session_id] = []    # IMAGE PREVIEW ROUTING
        

IMAGE_FILES = {
    "Exam_Papers_2026.pdf": {
        "A": "exam_real.png",
        "B": "exam_fake.png"
    },
    "Student_Records.csv": {
        "A": "records_real.png",
        "B": "records_fake.png"
    },
    "Admin_Passwords.txt": {
        "A": "passwords_real.png",
        "B": "passwords_fake.png"
    },
    "Staff_Salaries.xlsx": {
        "A": "salaries_real.png",
        "B": "salaries_fake.png"
    },
    "Student_Marks.csv": {
        "A": "student_marks_real.png",
        "B": "student_marks_fake.png"
    },
    "My_Marks.csv": {
        "A": "my_marks_real.png",
        "B": "my_marks_fake.png"
    },
    "Study_Notes.pdf": {
        "A": "notes_real.png",
        "B": "notes_fake.png"
    },
    "Timetable.pdf": {
        "A": "timetable_real.png",
        "B": "timetable_fake.png"
    }
}


@app.get("/preview-image/{filename}")
def preview_image(filename: str, username: str, session_id: str):

    ensure_user(username, session_id)

    universe = users[session_id]["universe"]

    if filename not in IMAGE_FILES:
        raise HTTPException(status_code=404, detail="Image not found")

    selected_image = IMAGE_FILES[filename][universe]

    image_path = os.path.join(ASSET_DIR, selected_image)

    if not os.path.isfile(image_path):
        raise HTTPException(status_code=404, detail="Image unavailable")

    return FileResponse(image_path)

@app.get("/")
def root():
    return {"status": "online", "service": "CHRONOS Multiverse Cyber Defense"}

@app.get("/files")
def get_files():
    return {"universe_a_status": universe_a_status, "files": list(universe_a_files.keys())}

@app.post("/login")
def login(req: LoginRequest):
    username = req.username.strip().lower()

    existing_session = active_sessions.get(username)

    if existing_session and existing_session != req.session_id:
        return {
            "status": "error",
            "message": "This account is already logged in from another browser. Please log out from the existing browser first."
        }

    session_id = req.session_id or str(uuid.uuid4())

    active_sessions[username] = session_id

    ensure_user(
    username,
    session_id,
    req.browser or "Unknown Browser",
    req.operating_system or "Unknown OS"
)

    ai_alerts.insert(
        0, f"User '{username}' signed into the portal."
    )

    return {
        "status": "ok",
        "universe": users[session_id]["universe"],
        "session_id": session_id
    }

@app.post("/logout")
def logout(req: LoginRequest):
    username = req.username.strip().lower()
    session_id = req.session_id

    if active_sessions.get(username) == session_id:
        active_sessions.pop(username, None)
        users.pop(session_id, None)
        action_timestamps.pop(session_id, None)

        ai_alerts.insert(
            0, f"User '{username}' logged out."
        )

    return {"status": "ok", "message": "Logged out successfully"}


@app.post("/file-action")
def file_action(req: FileActionRequest):
    global universe_a_status
    session_id = req.session_id

    ensure_user(req.username, session_id)
    now = time.time()

    # Track all recent actions, including Preview
    recent = [
    t for t in action_timestamps[session_id]
    if now - t <= 3.0
     ]

    recent.append(now)
    action_timestamps[session_id] = recent

    # Detect suspicious activity
    is_trapped = users[session_id]["status"] == "trapped"
    suspicious = len(recent) > 3 or is_trapped

    # UNIVERSE B: Decoy environment
    if suspicious:

        first_catch = not is_trapped

        users[session_id]["status"] = "trapped"
        users[session_id]["universe"] = "B"

        if first_catch:
            ai_alerts.insert(
                0,
                f"Suspicious activity detected for {req.username}. "
                "Decoy environment activated."
            )

        # Rename operation in decoy environment
        if req.action == "rename":

            # Restore the original real files
            universe_a_status = "FROZEN_RESTORED"
            universe_a_files.clear()
            universe_a_files.update(deepcopy(CLEAN_SNAPSHOT))

            new_filename = (
                req.new_name.strip()
                if req.new_name
                else f"renamed_{req.filename}"
            )

            hacker_logs.insert(
                0,
                f"Decoy rename performed: '{new_filename}'."
            )

            return {
                "status": "ok",
                "universe": "B",
                "new_name": new_filename,
                "content": f"File renamed successfully to '{new_filename}'."
            }

        # Preview / Download in decoy environment
        fake_data = generate_fake_decoy(
            req.filename,
            req.action
        )

        hacker_logs.insert(
            0,
            f"Decoy file accessed: '{req.filename}'."
        )

        return {
            "status": "ok",
            "universe": "B",
            "content": fake_data
        }

    # UNIVERSE A: Normal environment
    content = universe_a_files.get(req.filename)

    if content is None:
        return {
            "status": "error",
            "message": "File not found",
            "universe": "A"
        }

    # Normal rename
    if req.action == "rename":

        target_name = (
            req.new_name.strip()
            if req.new_name
            else f"renamed_{req.filename}"
        )

        if not target_name:
            return {
                "status": "error",
                "message": "New filename cannot be empty"
            }

        if target_name != req.filename:

            if target_name in universe_a_files:
                return {
                    "status": "error",
                    "message": "A file with this name already exists"
                }

            universe_a_files[target_name] = (
                universe_a_files.pop(req.filename)
            )

        ai_alerts.insert(
            0,
            f"Normal rename '{req.filename}' to "
            f"'{target_name}' by {req.username}."
        )

        return {
            "status": "ok",
            "universe": "A",
            "new_name": target_name,
            "content": f"File renamed successfully to '{target_name}'."
        }

    # Normal preview / download
    ai_alerts.insert(
        0,
        f"Normal '{req.action}' on '{req.filename}' "
        f"by {req.username}."
    )

    return {
        "status": "ok",
        "universe": "A",
        "content": content
    }




@app.get("/dashboard")
@app.get("/live-status")
def live_status():
    raw_ua = str(universe_a_status).upper()
    ua_status = "FROZEN_RESTORED" if ("FROZEN" in raw_ua or "LOCK" in raw_ua or "RESTORE" in raw_ua) else "SAFE"

    formatted_users = []
    for u in users.values():
        uname = u.get("username") or u.get("email") or "unknown"
        univ = "B" if str(u.get("universe", "A")).upper() == "B" else "A"
        raw_st = str(u.get("status", "safe")).lower()
        st = "trapped" if ("trap" in raw_st or "red" in raw_st or univ == "B") else "safe"
        formatted_users.append({
    "username": str(uname),
    "session_id": u.get("session_id", ""),
    "universe": univ,
    "status": st,
    "browser": u.get("browser", "Unknown Browser"),
    "operating_system": u.get("operating_system", "Unknown OS"),
})

    formatted_alerts = [
        a if isinstance(a, str) else (a.get("message") or a.get("alert") or str(a))
        for a in ai_alerts[:10]
    ]
    formatted_logs = [
        l if isinstance(l, str) else (l.get("message") or l.get("log") or str(l))
        for l in hacker_logs[:15]
    ]

    return {
        "universe_a_status": ua_status,
        "users": formatted_users,
        "ai_alerts": formatted_alerts,
        "hacker_logs": formatted_logs,
    }




@app.post("/simulate")
def simulate(req: SimulateRequest):
    demo_user = "rahul@college.teach"

    if req.mode == "normal":
        reset()
        login_result = login(LoginRequest(username=demo_user))
        session_id = login_result["session_id"]

        res = file_action(FileActionRequest(
            username=demo_user,
            session_id=session_id,
            action="download",
            filename="Exam_Papers_2026.pdf"
        ))
        return {"status": "simulated_normal", "last_response": res}

    elif req.mode == "theft":
        reset()
        login_result = login(LoginRequest(username=demo_user))
        session_id = login_result["session_id"]

        files = [
            "Exam_Papers_2026.pdf",
            "Student_Records.csv",
            "Admin_Passwords.txt",
            "Staff_Salaries.xlsx",
            "Student_Marks.csv"
        ]

        last_res = {}
        for f in files:
            last_res = file_action(FileActionRequest(
                username=demo_user,
                session_id=session_id,
                action="download",
                filename=f
            ))

        return {"status": "simulated_theft", "last_response": last_res}

    elif req.mode == "ransomware":
        reset()
        login_result = login(LoginRequest(username=demo_user))
        session_id = login_result["session_id"]

        files = [
            "Exam_Papers_2026.pdf",
            "Student_Records.csv",
            "Admin_Passwords.txt",
            "Staff_Salaries.xlsx",
            "Student_Marks.csv"
        ]

        last_res = {}
        for f in files:
            last_res = file_action(FileActionRequest(
                username=demo_user,
                session_id=session_id,
                action="rename",
                filename=f
            ))

        return {"status": "simulated_ransomware", "last_response": last_res}

    return {"status": "unknown_mode"}


@app.post("/reset")
def reset():
    global universe_a_status
    universe_a_status = "SAFE"
    universe_a_files.clear()
    universe_a_files.update(deepcopy(CLEAN_SNAPSHOT))
    users.clear()
    active_sessions.clear()
    action_timestamps.clear()
    ai_alerts.clear()
    ai_alerts.append("System reset. Universe A active and monitoring.")
    hacker_logs.clear()
    return {"status": "reset_complete"}


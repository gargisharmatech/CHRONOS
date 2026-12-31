# CHRONOS  
### Multiverse-Based Ransomware and Data-Theft Deception System

**CHRONOS** is a cybersecurity deception prototype designed to detect suspicious file activity and redirect potentially malicious users into a simulated decoy environment, while preserving the integrity of the original environment.

Instead of immediately blocking suspicious activity, CHRONOS uses a multiverse-based approach: legitimate users operate in **Universe A**, while suspicious sessions are redirected to **Universe B**, a deceptive environment designed to simulate normal file operations.

## Key Features

- **Multiverse Architecture:** Separate legitimate and decoy environments.
- **Suspicious Activity Detection:** Monitors rapid file operations to identify potentially suspicious behavior.
- **Automated Decoy Activation:** Redirects suspicious sessions into Universe B.
- **File Operations:** Supports file preview, download, and rename simulations.
- **Control Room Dashboard:** Provides session monitoring, alerts, activity logs, and judge-triggered simulations.
- **Simulated Recovery:** Demonstrates restoration of the original environment during the ransomware simulation.
- **AI-Generated Decoy Content:** Uses Gemini when configured, with a local fallback for generating simulated decoy content.

## How CHRONOS Works

1. A user logs into the File Portal.
2. The user interacts with files in Universe A.
3. CHRONOS monitors file activity through the backend.
4. When suspicious activity is detected, the session is redirected to Universe B.
5. The suspicious user continues interacting with simulated decoy data.
6. The Control Room displays alerts and activity logs for monitoring.

## Technology Stack

| Component | Technology |
|---|---|
| File Portal | HTML, CSS, JavaScript |
| Control Room | React, Vite |
| Backend | Python, FastAPI |
| AI Integration | Google Gemini API (optional) |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## Project Structure

```text
CHRONOS/
├── index.html
├── portal/
│   └── login.html
├── control-room/
│   └── src/
├── backend/
│   ├── main.py
│   └── requirements.txt
└── README.md
```

## Live Deployment

- **CHRONOS Interface:** [Open CHRONOS](https://chronos-pink-pi.vercel.app/)
- **Control Room:** [Open Control Room](https://chronos-pink-pi.vercel.app/)
- **Backend API:** [Open API Documentation](https://chronos-ubtt.onrender.com/docs)

## Future Enhancements

- Machine Learning-based anomaly detection using Isolation Forest.
- More advanced behavioral analysis and adaptive detection thresholds.
- Persistent storage for session and security-event records.
- Enhanced authentication and access-control mechanisms.
- Advanced threat analytics and reporting.

## Important Disclaimer

CHRONOS is a hackathon prototype demonstrating cybersecurity deception concepts through simulated environments and synthetic data. It is not a production-ready endpoint security or ransomware prevention solution.

## Team

Developed as a cybersecurity hackathon project.

---

**CHRONOS — Detect. Deceive. Defend.**

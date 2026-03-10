# Enterprise Incident Management System (EIMS)

A full-stack corporate ticketing platform built with **FastAPI** (async Python) + **React** + **SQLite**.

---

## 📁 Project Structure

```
EIMS/
├── backend/
│   ├── app/
│   │   ├── main.py            ← FastAPI app entry point, CORS, lifespan
│   │   ├── database.py        ← Async SQLAlchemy engine + session
│   │   ├── models.py          ← ORM models: User, Incident (with enums)
│   │   ├── schemas.py         ← Pydantic v2 validation schemas
│   │   ├── background_tasks.py← SLA monitoring via BackgroundTasks
│   │   ├── csv_exporter.py    ← CSV report generator (built-in csv module)
│   │   └── routers/
│   │       ├── incidents.py   ← Async CRUD for incidents + dashboard stats
│   │       ├── users.py       ← Async CRUD for users
│   │       └── reports.py     ← CSV export & download endpoints
│   ├── seed.py                ← Populate DB with sample data
│   └── requirements.txt
│
└── frontend/
    ├── public/index.html
    └── src/
        ├── App.js             ← Root component + routing
        ├── api.js             ← Axios API client
        ├── index.css          ← Full dark-theme design system
        └── components/
            ├── Sidebar.js
            ├── Dashboard.js         ← Stats + recent incidents
            ├── LiveTicketFeed.js    ← Live auto-refreshing ticket list
            ├── SubmitIncident.js    ← Incident submission form
            ├── IncidentDetailModal.js
            ├── EditIncidentModal.js
            ├── UsersPage.js
            ├── ReportsPage.js
            ├── PriorityBadge.js
            └── StatusBadge.js
```

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Seed the database with sample data
python seed.py

# Start the server
uvicorn app.main:app --reload --port 8000
```

API docs available at: **http://localhost:8000/docs**

---

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm start
```

App available at: **http://localhost:3000**

---

## ✨ Key Features

| Feature | Implementation |
|---|---|
| **Async API** | FastAPI with `async`/`await` throughout all routes |
| **Data Validation** | Pydantic v2 schemas with Priority enum (`Low`/`Medium`/`High`) |
| **ORM Relationships** | SQLAlchemy User→Incident foreign keys with `selectinload` |
| **SLA Monitoring** | `BackgroundTasks` alerts if High-priority ticket isn't actioned in 30 min |
| **CSV Export** | Python `csv` module exports all Resolved tickets to downloadable file |
| **Live Feed** | React polls backend every 15 seconds for new incidents |
| **Dashboard** | Real-time stats: total, open, in-progress, resolved, SLA breaches |
| **Filters** | Filter by Status, Priority; search by title/description |

---

## 🛠 API Endpoints

### Incidents
- `POST   /incidents/`         — Create incident (triggers SLA background task if High)
- `GET    /incidents/`         — List all (filter by status/priority)
- `GET    /incidents/{id}`     — Get one
- `PATCH  /incidents/{id}`     — Update (status, assignee, notes)
- `DELETE /incidents/{id}`     — Delete
- `GET    /incidents/stats/dashboard` — Aggregated stats

### Users
- `POST   /users/`      — Create user
- `GET    /users/`      — List users
- `GET    /users/{id}`  — Get one
- `PATCH  /users/{id}`  — Update
- `DELETE /users/{id}`  — Soft delete

### Reports
- `POST /reports/export-csv`           — Generate CSV of resolved tickets
- `GET  /reports/download-csv/{file}`  — Download the CSV file

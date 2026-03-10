"""
Seed script – populates the database with sample users and incidents for demo purposes.
Run: python seed.py
"""
import asyncio
from sqlalchemy import delete
from app.database import init_db, AsyncSessionLocal
from app.models import User, Incident, PriorityEnum, StatusEnum
from datetime import datetime


# Matches TEST_USERS in frontend/src/data/testUsers.js (same order → same IDs)
SAMPLE_USERS = [
    # id 1
    {"username": "suraj",     "email": "suraj@company.com",     "full_name": "Suraj Sahu",       "department": "Engineering", "role": "Employee"},
    # id 2
    {"username": "samikshya", "email": "samikshya@company.com", "full_name": "Samikshya Parija", "department": "Finance",      "role": "Employee"},
    # id 3
    {"username": "nishika",   "email": "nishika@company.com",   "full_name": "Nishika Mouriya",  "department": "IT",           "role": "IT Staff"},
    # id 4
    {"username": "piyush",    "email": "piyush@company.com",    "full_name": "Piyush Gaurav",    "department": "IT",           "role": "IT Staff"},
    # id 5
    {"username": "admin",     "email": "admin@company.com",     "full_name": "System Admin",     "department": "IT",           "role": "Admin"},
    # id 6
    {"username": "pritish",   "email": "pritish@company.com",   "full_name": "Pritish Pradhan",  "department": "IT",           "role": "IT Staff"},
]

SAMPLE_INCIDENTS = [
    # reporter: suraj (1)
    {"title": "Cannot access email client", "description": "Outlook crashes on startup after Windows update. Error code 0x8000FFFF.", "priority": PriorityEnum.High, "status": StatusEnum.Open, "category": "Email", "reporter_id": 1},
    # reporter: samikshya (2), assignee: nishika (3)
    {"title": "VPN connection drops every hour", "description": "Company VPN disconnects randomly approximately every 60 minutes, disrupting remote work sessions.", "priority": PriorityEnum.High, "status": StatusEnum.In_Progress, "category": "Network", "reporter_id": 2, "assignee_id": 3},
    # reporter: suraj (1)
    {"title": "Printer offline on Floor 3", "description": "The HP LaserJet on Floor 3 shows offline status. Tried restarting but issue persists.", "priority": PriorityEnum.Medium, "status": StatusEnum.Open, "category": "Hardware", "reporter_id": 1},
    # reporter: samikshya (2), assignee: piyush (4)
    {"title": "Slow internet in meeting room B", "description": "Internet speed in Meeting Room B is very slow, affecting video calls.", "priority": PriorityEnum.Medium, "status": StatusEnum.Resolved, "category": "Network", "reporter_id": 2, "assignee_id": 4, "resolution_notes": "Replaced faulty network switch.", "resolved_at": datetime(2026, 3, 8, 14, 30)},
    # reporter: suraj (1)
    {"title": "Software license expired", "description": "Adobe Creative Suite license has expired for the design team. Need renewal.", "priority": PriorityEnum.Low, "status": StatusEnum.Open, "category": "Software", "reporter_id": 1},
    # reporter: samikshya (2), assignee: nishika (3)
    {"title": "Monitor flickering on workstation 12", "description": "Monitor connected to workstation 12 flickers intermittently. Possibly hardware issue.", "priority": PriorityEnum.Low, "status": StatusEnum.Closed, "category": "Hardware", "reporter_id": 2, "assignee_id": 3, "resolution_notes": "Replaced display cable.", "resolved_at": datetime(2026, 3, 5, 10, 0)},
    # reporter: admin (5)
    {"title": "Database backup failure alert", "description": "Automated nightly backup for the production DB failed with error: disk quota exceeded.", "priority": PriorityEnum.High, "status": StatusEnum.Open, "category": "Database", "reporter_id": 5},
    # reporter: nishika (3), assignee: piyush (4)
    {"title": "New employee onboarding - laptop setup", "description": "New hire starting Monday needs laptop configured with standard software suite.", "priority": PriorityEnum.Medium, "status": StatusEnum.In_Progress, "category": "Onboarding", "reporter_id": 3, "assignee_id": 4},
    # reporter: pritish (6)
    {"title": "WiFi drops in server room", "description": "Wireless access point in server room keeps dropping connection every 30 minutes.", "priority": PriorityEnum.High, "status": StatusEnum.Open, "category": "Network", "reporter_id": 6},
    # reporter: piyush (4), assignee: pritish (6)
    {"title": "Antivirus definitions out of date", "description": "Several workstations have antivirus definitions older than 7 days. Needs immediate update.", "priority": PriorityEnum.Medium, "status": StatusEnum.In_Progress, "category": "Security", "reporter_id": 4, "assignee_id": 6},
]


async def seed():
    await init_db()
    async with AsyncSessionLocal() as session:
        # Clear existing data
        await session.execute(delete(Incident))
        await session.execute(delete(User))
        await session.commit()
        print("🗑️  Cleared existing data.")

        # Add users
        users = []
        for u in SAMPLE_USERS:
            user = User(**u)
            session.add(user)
            users.append(user)
        await session.commit()
        for u in users:
            await session.refresh(u)

        print(f"✅ Created {len(users)} users")

        # Add incidents
        incidents = []
        for i_data in SAMPLE_INCIDENTS:
            incident = Incident(**i_data)
            session.add(incident)
            incidents.append(incident)
        await session.commit()

        print(f"✅ Created {len(incidents)} incidents")
        print("🌱 Database seeded successfully!")


if __name__ == "__main__":
    asyncio.run(seed())

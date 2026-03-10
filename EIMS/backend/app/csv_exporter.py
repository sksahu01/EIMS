import csv
import os
import logging
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.models import Incident, StatusEnum

logger = logging.getLogger("eims.csv")

REPORTS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "reports")


def ensure_reports_dir():
    os.makedirs(REPORTS_DIR, exist_ok=True)


async def export_resolved_tickets_to_csv(db: AsyncSession) -> dict:
    """
    Fetches all 'Resolved' incidents from the DB and exports them to a timestamped CSV file.
    Returns a dict with file path and count.
    """
    ensure_reports_dir()

    result = await db.execute(
        select(Incident)
        .options(selectinload(Incident.reporter), selectinload(Incident.assignee))
        .where(Incident.status == StatusEnum.Resolved)
        .order_by(Incident.resolved_at.desc())
    )
    resolved_incidents = result.scalars().all()

    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    filename = f"resolved_incidents_{timestamp}.csv"
    filepath = os.path.join(REPORTS_DIR, filename)

    fieldnames = [
        "id",
        "title",
        "description",
        "priority",
        "category",
        "status",
        "reporter_name",
        "reporter_email",
        "reporter_department",
        "assignee_name",
        "assignee_email",
        "created_at",
        "resolved_at",
        "resolution_notes",
        "sla_breached",
    ]

    with open(filepath, mode="w", newline="", encoding="utf-8") as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()

        for incident in resolved_incidents:
            writer.writerow({
                "id": incident.id,
                "title": incident.title,
                "description": incident.description,
                "priority": incident.priority.value,
                "category": incident.category,
                "status": incident.status.value,
                "reporter_name": incident.reporter.full_name if incident.reporter else "N/A",
                "reporter_email": incident.reporter.email if incident.reporter else "N/A",
                "reporter_department": incident.reporter.department if incident.reporter else "N/A",
                "assignee_name": incident.assignee.full_name if incident.assignee else "Unassigned",
                "assignee_email": incident.assignee.email if incident.assignee else "N/A",
                "created_at": incident.created_at.isoformat() if incident.created_at else "",
                "resolved_at": incident.resolved_at.isoformat() if incident.resolved_at else "",
                "resolution_notes": incident.resolution_notes or "",
                "sla_breached": "Yes" if incident.sla_breached else "No",
            })

    logger.info(f"📊 CSV Export complete: {len(resolved_incidents)} resolved tickets → {filepath}")

    return {
        "message": "CSV export successful",
        "file_path": filepath,
        "total_exported": len(resolved_incidents),
    }

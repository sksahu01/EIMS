import asyncio
import logging
from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from app.models import Incident, PriorityEnum, StatusEnum

logger = logging.getLogger("eims.sla")

# SLA thresholds (in minutes)
SLA_THRESHOLDS = {
    PriorityEnum.High: 30,       # 30 minutes for High priority
    PriorityEnum.Medium: 240,    # 4 hours for Medium
    PriorityEnum.Low: 1440,      # 24 hours for Low
}


async def check_sla_breach(incident_id: int, priority: PriorityEnum, db_session_factory):
    """
    Background task: waits for the SLA threshold, then checks if the ticket
    has been moved to 'In Progress'. If not, logs a breach alert and marks the ticket.
    """
    threshold_minutes = SLA_THRESHOLDS.get(priority, 30)
    wait_seconds = threshold_minutes * 60

    logger.warning(
        f"⏱️  SLA MONITOR STARTED — Incident #{incident_id} | Priority: {priority.value} "
        f"| SLA Threshold: {threshold_minutes} min"
    )

    # For demo purposes, use a shorter wait for High priority
    demo_wait = 30 if priority == PriorityEnum.High else wait_seconds
    await asyncio.sleep(demo_wait)

    async with db_session_factory() as session:
        result = await session.execute(
            select(Incident).where(Incident.id == incident_id)
        )
        incident = result.scalar_one_or_none()

        if incident is None:
            return

        if incident.status == StatusEnum.Open:
            # Mark SLA as breached
            await session.execute(
                update(Incident)
                .where(Incident.id == incident_id)
                .values(sla_breached=True)
            )
            await session.commit()

            logger.error(
                f"\n{'='*60}\n"
                f"🚨 SLA BREACH ALERT!\n"
                f"  Incident ID : #{incident_id}\n"
                f"  Title       : {incident.title}\n"
                f"  Priority    : {priority.value}\n"
                f"  Status      : {incident.status.value} (Still OPEN!)\n"
                f"  Created At  : {incident.created_at}\n"
                f"  SLA Limit   : {threshold_minutes} minutes\n"
                f"  ACTION REQUIRED: Assign this ticket immediately!\n"
                f"{'='*60}\n"
            )
        else:
            logger.info(
                f"✅ SLA CHECK PASSED — Incident #{incident_id} is now '{incident.status.value}'"
            )


async def monitor_all_open_high_priority(db_session_factory):
    """
    Startup task: checks existing open high-priority tickets for potential SLA breaches.
    """
    async with db_session_factory() as session:
        result = await session.execute(
            select(Incident).where(
                Incident.priority == PriorityEnum.High,
                Incident.status == StatusEnum.Open,
                Incident.sla_breached == False  # noqa
            )
        )
        incidents = result.scalars().all()

        for incident in incidents:
            elapsed = (datetime.utcnow() - incident.created_at).total_seconds() / 60
            threshold = SLA_THRESHOLDS[PriorityEnum.High]

            if elapsed >= threshold:
                await session.execute(
                    update(Incident)
                    .where(Incident.id == incident.id)
                    .values(sla_breached=True)
                )
                logger.error(
                    f"🚨 STARTUP SLA BREACH DETECTED: Incident #{incident.id} "
                    f"'{incident.title}' has been open for {elapsed:.1f} min (SLA: {threshold} min)"
                )

        await session.commit()

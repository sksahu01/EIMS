from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from app.database import get_db, AsyncSessionLocal
from app.models import Incident, User, PriorityEnum, StatusEnum
from app.schemas import IncidentCreate, IncidentResponse, IncidentUpdate, DashboardStats
from app.background_tasks import check_sla_breach

router = APIRouter(prefix="/incidents", tags=["Incidents"])


@router.post("/", response_model=IncidentResponse, status_code=status.HTTP_201_CREATED)
async def create_incident(
    incident: IncidentCreate,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
):
    """Submit a new incident. Automatically triggers SLA monitoring for High priority."""
    # Validate reporter exists
    reporter = await db.execute(select(User).where(User.id == incident.reporter_id))
    if not reporter.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Reporter user not found.")

    new_incident = Incident(**incident.model_dump())
    db.add(new_incident)
    await db.commit()
    await db.refresh(new_incident)

    # Load relationships
    result = await db.execute(
        select(Incident)
        .options(selectinload(Incident.reporter), selectinload(Incident.assignee))
        .where(Incident.id == new_incident.id)
    )
    new_incident = result.scalar_one()

    # Trigger SLA background task for High priority
    if incident.priority == PriorityEnum.High:
        background_tasks.add_task(
            check_sla_breach,
            incident_id=new_incident.id,
            priority=incident.priority,
            db_session_factory=AsyncSessionLocal,
        )

    return new_incident


@router.get("/", response_model=List[IncidentResponse])
async def list_incidents(
    skip: int = 0,
    limit: int = 50,
    status: Optional[StatusEnum] = Query(None),
    priority: Optional[PriorityEnum] = Query(None),
    category: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """List all incidents with optional filters."""
    query = (
        select(Incident)
        .options(selectinload(Incident.reporter), selectinload(Incident.assignee))
        .order_by(Incident.created_at.desc())
    )
    if status:
        query = query.where(Incident.status == status)
    if priority:
        query = query.where(Incident.priority == priority)
    if category:
        query = query.where(Incident.category.ilike(f"%{category}%"))

    result = await db.execute(query.offset(skip).limit(limit))
    return result.scalars().all()


@router.get("/stats/dashboard", response_model=DashboardStats)
async def get_dashboard_stats(db: AsyncSession = Depends(get_db)):
    """Get aggregated statistics for the dashboard."""
    total = await db.execute(select(func.count(Incident.id)))
    open_count = await db.execute(select(func.count(Incident.id)).where(Incident.status == StatusEnum.Open))
    in_prog = await db.execute(select(func.count(Incident.id)).where(Incident.status == StatusEnum.In_Progress))
    resolved = await db.execute(select(func.count(Incident.id)).where(Incident.status == StatusEnum.Resolved))
    closed = await db.execute(select(func.count(Incident.id)).where(Incident.status == StatusEnum.Closed))
    high_open = await db.execute(
        select(func.count(Incident.id)).where(
            Incident.priority == PriorityEnum.High,
            Incident.status == StatusEnum.Open,
        )
    )
    sla_breached = await db.execute(
        select(func.count(Incident.id)).where(Incident.sla_breached == True)  # noqa
    )

    return DashboardStats(
        total_incidents=total.scalar(),
        open_incidents=open_count.scalar(),
        in_progress_incidents=in_prog.scalar(),
        resolved_incidents=resolved.scalar(),
        closed_incidents=closed.scalar(),
        high_priority_open=high_open.scalar(),
        sla_breached_count=sla_breached.scalar(),
    )


@router.get("/{incident_id}", response_model=IncidentResponse)
async def get_incident(incident_id: int, db: AsyncSession = Depends(get_db)):
    """Retrieve a single incident by ID."""
    result = await db.execute(
        select(Incident)
        .options(selectinload(Incident.reporter), selectinload(Incident.assignee))
        .where(Incident.id == incident_id)
    )
    incident = result.scalar_one_or_none()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found.")
    return incident


@router.patch("/{incident_id}", response_model=IncidentResponse)
async def update_incident(
    incident_id: int,
    updates: IncidentUpdate,
    db: AsyncSession = Depends(get_db),
):
    """Update an incident (status, priority, assignee, etc.)."""
    result = await db.execute(
        select(Incident)
        .options(selectinload(Incident.reporter), selectinload(Incident.assignee))
        .where(Incident.id == incident_id)
    )
    incident = result.scalar_one_or_none()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found.")

    update_data = updates.model_dump(exclude_unset=True)

    # Auto-set resolved_at when status changes to Resolved
    if update_data.get("status") == StatusEnum.Resolved and incident.status != StatusEnum.Resolved:
        update_data["resolved_at"] = datetime.utcnow()

    # Validate assignee if provided
    if "assignee_id" in update_data and update_data["assignee_id"]:
        assignee = await db.execute(select(User).where(User.id == update_data["assignee_id"]))
        if not assignee.scalar_one_or_none():
            raise HTTPException(status_code=404, detail="Assignee user not found.")

    for key, value in update_data.items():
        setattr(incident, key, value)

    incident.updated_at = datetime.utcnow()
    await db.commit()
    await db.refresh(incident)

    # Reload with relationships
    result = await db.execute(
        select(Incident)
        .options(selectinload(Incident.reporter), selectinload(Incident.assignee))
        .where(Incident.id == incident_id)
    )
    return result.scalar_one()


@router.delete("/{incident_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_incident(incident_id: int, db: AsyncSession = Depends(get_db)):
    """Delete an incident."""
    result = await db.execute(select(Incident).where(Incident.id == incident_id))
    incident = result.scalar_one_or_none()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found.")
    await db.delete(incident)
    await db.commit()

import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, Enum, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from app.database import Base


class PriorityEnum(str, enum.Enum):
    Low = "Low"
    Medium = "Medium"
    High = "High"


class StatusEnum(str, enum.Enum):
    Open = "Open"
    In_Progress = "In Progress"
    Resolved = "Resolved"
    Closed = "Closed"

    @classmethod
    def _missing_(cls, value):
        # Allow lookup by name (e.g. "In_Progress") or value (e.g. "In Progress")
        for member in cls:
            if member.name == value or member.value == value:
                return member
        return None


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, index=True, nullable=False)
    email = Column(String(200), unique=True, index=True, nullable=False)
    full_name = Column(String(200), nullable=False)
    department = Column(String(100), default="General")
    role = Column(String(50), default="Employee")  # Employee | IT Staff | Admin
    created_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)

    incidents = relationship("Incident", back_populates="reporter", foreign_keys="Incident.reporter_id")
    assigned_incidents = relationship("Incident", back_populates="assignee", foreign_keys="Incident.assignee_id")


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(300), nullable=False)
    description = Column(Text, nullable=False)
    priority = Column(Enum(PriorityEnum), nullable=False, default=PriorityEnum.Medium)
    status = Column(Enum(StatusEnum), nullable=False, default=StatusEnum.Open)
    category = Column(String(100), default="General IT")
    reporter_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    assignee_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)
    sla_breached = Column(Boolean, default=False)
    resolution_notes = Column(Text, nullable=True)

    reporter = relationship("User", back_populates="incidents", foreign_keys=[reporter_id])
    assignee = relationship("User", back_populates="assigned_incidents", foreign_keys=[assignee_id])

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field, field_validator
from app.models import PriorityEnum, StatusEnum


# ─── User Schemas ───────────────────────────────────────────────────────────

class UserBase(BaseModel):
    username: str = Field(..., min_length=3, max_length=100, description="Unique username")
    email: EmailStr
    full_name: str = Field(..., min_length=1, max_length=200)
    department: Optional[str] = "General"
    role: Optional[str] = Field(default="Employee", pattern="^(Employee|IT Staff|Admin)$")


class UserCreate(UserBase):
    pass


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    department: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None


class UserResponse(UserBase):
    id: int
    created_at: datetime
    is_active: bool

    model_config = {"from_attributes": True}


# ─── Incident Schemas ────────────────────────────────────────────────────────

class IncidentBase(BaseModel):
    title: str = Field(..., min_length=5, max_length=300, description="Short description of the issue")
    description: str = Field(..., min_length=10, description="Detailed description of the incident")
    priority: PriorityEnum = Field(default=PriorityEnum.Medium, description="Must be Low, Medium, or High")
    category: Optional[str] = Field(default="General IT", max_length=100)


class IncidentCreate(IncidentBase):
    reporter_id: int = Field(..., description="ID of the user reporting the incident")

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, v):
        if v not in (PriorityEnum.Low, PriorityEnum.Medium, PriorityEnum.High):
            raise ValueError("Priority must be 'Low', 'Medium', or 'High'")
        return v


class IncidentUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=5, max_length=300)
    description: Optional[str] = Field(None, min_length=10)
    priority: Optional[PriorityEnum] = None
    status: Optional[StatusEnum] = None
    category: Optional[str] = None
    assignee_id: Optional[int] = None
    resolution_notes: Optional[str] = None


class IncidentResponse(IncidentBase):
    id: int
    status: StatusEnum
    reporter_id: int
    assignee_id: Optional[int] = None
    created_at: datetime
    updated_at: datetime
    resolved_at: Optional[datetime] = None
    sla_breached: bool
    resolution_notes: Optional[str] = None
    reporter: Optional[UserResponse] = None
    assignee: Optional[UserResponse] = None

    model_config = {"from_attributes": True}


# ─── Reporting Schemas ───────────────────────────────────────────────────────

class DashboardStats(BaseModel):
    total_incidents: int
    open_incidents: int
    in_progress_incidents: int
    resolved_incidents: int
    closed_incidents: int
    high_priority_open: int
    sla_breached_count: int


class CSVExportResponse(BaseModel):
    message: str
    file_path: str
    total_exported: int

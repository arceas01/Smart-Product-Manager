from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


ProjectStatus = Literal["planning", "active", "completed", "on_hold"]
RequirementType = Literal["functional", "non-functional"]
Priority = Literal["high", "medium", "low"]
RequirementStatus = Literal["draft", "review", "approved", "implemented"]


class ProjectCreate(BaseModel):
    id: str | None = Field(default=None, min_length=1, max_length=64)
    name: str = Field(min_length=1, max_length=200)
    description: str = ""
    status: ProjectStatus = "planning"
    progress: int = Field(default=0, ge=0, le=100)
    color: str = "#6366f1"
    techStack: list[str] = Field(default_factory=list)
    members: int = Field(default=1, ge=0)


class ProjectUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    status: ProjectStatus | None = None
    progress: int | None = Field(default=None, ge=0, le=100)
    color: str | None = None
    techStack: list[str] | None = None
    members: int | None = Field(default=None, ge=0)


class ProjectRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    description: str
    status: str
    progress: int
    createdAt: datetime
    updatedAt: datetime
    color: str
    techStack: list[str]
    members: int


class RequirementCreate(BaseModel):
    id: str | None = Field(default=None, min_length=1, max_length=64)
    title: str = Field(min_length=1, max_length=250)
    description: str = ""
    type: RequirementType = "functional"
    priority: Priority = "medium"
    status: RequirementStatus = "draft"


class RequirementUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=250)
    description: str | None = None
    type: RequirementType | None = None
    priority: Priority | None = None
    status: RequirementStatus | None = None


class RequirementRead(BaseModel):
    id: str
    projectId: str
    title: str
    description: str
    type: str
    priority: str
    status: str
    createdAt: datetime

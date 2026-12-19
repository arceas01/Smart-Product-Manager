import json
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Project
from app.schemas import ProjectCreate, ProjectRead, ProjectUpdate

router = APIRouter(prefix="/projects", tags=["Projects"])


def to_project_read(project: Project) -> ProjectRead:
    return ProjectRead(
        id=project.id,
        name=project.name,
        description=project.description,
        status=project.status,
        progress=project.progress,
        createdAt=project.created_at,
        updatedAt=project.updated_at,
        color=project.color,
        techStack=json.loads(project.tech_stack or "[]"),
        members=project.members,
    )


@router.get("", response_model=list[ProjectRead])
def list_projects(db: Session = Depends(get_db)):
    return [to_project_read(p) for p in db.query(Project).order_by(Project.created_at.desc()).all()]


@router.post("", response_model=ProjectRead, status_code=status.HTTP_201_CREATED)
def create_project(payload: ProjectCreate, db: Session = Depends(get_db)):
    project_id = payload.id or str(uuid4())
    if db.get(Project, project_id):
        raise HTTPException(status_code=409, detail="Project ID already exists.")

    project = Project(
        id=project_id,
        name=payload.name,
        description=payload.description,
        status=payload.status,
        progress=payload.progress,
        color=payload.color,
        tech_stack=json.dumps(payload.techStack),
        members=payload.members,
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return to_project_read(project)


@router.get("/{project_id}", response_model=ProjectRead)
def get_project(project_id: str, db: Session = Depends(get_db)):
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")
    return to_project_read(project)


@router.patch("/{project_id}", response_model=ProjectRead)
def update_project(project_id: str, payload: ProjectUpdate, db: Session = Depends(get_db)):
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    changes = payload.model_dump(exclude_unset=True)
    if "techStack" in changes:
        project.tech_stack = json.dumps(changes.pop("techStack"))
    for key, value in changes.items():
        setattr(project, key, value)

    db.commit()
    db.refresh(project)
    return to_project_read(project)


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: str, db: Session = Depends(get_db)):
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")
    db.delete(project)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)

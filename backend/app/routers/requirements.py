from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Project, Requirement
from app.schemas import RequirementCreate, RequirementRead, RequirementUpdate

router = APIRouter(tags=["Requirements"])


def to_requirement_read(item: Requirement) -> RequirementRead:
    return RequirementRead(
        id=item.id,
        projectId=item.project_id,
        title=item.title,
        description=item.description,
        type=item.type,
        priority=item.priority,
        status=item.status,
        createdAt=item.created_at,
    )


@router.get("/projects/{project_id}/requirements", response_model=list[RequirementRead])
def list_requirements(project_id: str, db: Session = Depends(get_db)):
    if not db.get(Project, project_id):
        raise HTTPException(status_code=404, detail="Project not found.")
    rows = (
        db.query(Requirement)
        .filter(Requirement.project_id == project_id)
        .order_by(Requirement.created_at.desc())
        .all()
    )
    return [to_requirement_read(row) for row in rows]


@router.post(
    "/projects/{project_id}/requirements",
    response_model=RequirementRead,
    status_code=status.HTTP_201_CREATED,
)
def create_requirement(
    project_id: str, payload: RequirementCreate, db: Session = Depends(get_db)
):
    if not db.get(Project, project_id):
        raise HTTPException(status_code=404, detail="Project not found.")

    item = Requirement(
        id=payload.id or str(uuid4()),
        project_id=project_id,
        title=payload.title,
        description=payload.description,
        type=payload.type,
        priority=payload.priority,
        status=payload.status,
    )
    if db.get(Requirement, item.id):
        raise HTTPException(status_code=409, detail="Requirement ID already exists.")

    db.add(item)
    db.commit()
    db.refresh(item)
    return to_requirement_read(item)


@router.get("/requirements/{requirement_id}", response_model=RequirementRead)
def get_requirement(requirement_id: str, db: Session = Depends(get_db)):
    item = db.get(Requirement, requirement_id)
    if not item:
        raise HTTPException(status_code=404, detail="Requirement not found.")
    return to_requirement_read(item)


@router.patch("/requirements/{requirement_id}", response_model=RequirementRead)
def update_requirement(
    requirement_id: str, payload: RequirementUpdate, db: Session = Depends(get_db)
):
    item = db.get(Requirement, requirement_id)
    if not item:
        raise HTTPException(status_code=404, detail="Requirement not found.")

    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, key, value)

    db.commit()
    db.refresh(item)
    return to_requirement_read(item)


@router.delete("/requirements/{requirement_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_requirement(requirement_id: str, db: Session = Depends(get_db)):
    item = db.get(Requirement, requirement_id)
    if not item:
        raise HTTPException(status_code=404, detail="Requirement not found.")
    db.delete(item)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)

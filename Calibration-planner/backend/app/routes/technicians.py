from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import schemas, models, database
from app.auth import get_current_user
from app.schemas import UserResponse
from typing import List
router = APIRouter()

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/technicians/", response_model=schemas.TechnicianResponse, status_code=status.HTTP_201_CREATED)
def create_technician(
    technician: schemas.TechnicianCreate,
    db: Session = Depends(get_db),
    current_user: schemas.UserResponse = Depends(get_current_user),
):
    existing_email = db.query(models.Technician).filter(models.Technician.email == technician.email).first()
    if existing_email:
        raise HTTPException(status_code=400, detail="Technician with this email already exists")
    existing_phone = db.query(models.Technician).filter(models.Technician.phone == technician.phone).first()
    if existing_phone:
        raise HTTPException(status_code=400, detail="Technician with this phone number already exists")
    db_tech = models.Technician(**technician.model_dump(), manager_id=current_user.id)
    db.add(db_tech)
    db.commit()
    db.refresh(db_tech)
    return db_tech

@router.get("/technicians/", response_model=List[schemas.TechnicianResponse])
def get_technicians(
    db: Session = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user)
):
    return db.query(models.Technician).filter(models.Technician.manager_id == current_user.id).all()
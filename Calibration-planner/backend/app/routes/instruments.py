from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import and_
from app import schemas, models, database
from app.auth import get_current_user  
from app.schemas import UserResponse
from datetime import date as dt_date
from typing import Optional
from pydantic import BaseModel
from dateutil.relativedelta import relativedelta

router = APIRouter()

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

class InstrumentUpdate(BaseModel):
    serial_number: Optional[str] = None
    model: Optional[str] = None
    manufacturer: Optional[str] = None
    department: Optional[str] = None
    technician: Optional[str] = None
    frequency: Optional[int] = None
    calibration_date: Optional[dt_date] = None
    notes: Optional[str] = None
    status: Optional[str] = None
    complete_calibration: Optional[bool] = None  # New flag

@router.get("/instruments/", response_model=list[schemas.InstrumentResponse])
def get_instruments(
    db: Session = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user)  
):
    instruments = db.query(models.Instrument).filter(models.Instrument.manager_id == current_user.id).all()
    today = dt_date.today()
    for inst in instruments:
        cal_date = inst.calibration_date
        if cal_date:
            days_until_due = (cal_date - today).days
            if days_until_due < 0:
                inst.status = "Overdue"
            elif 0 <= days_until_due <= 30:
                inst.status = "Due Soon"
            else:
                inst.status = "OK"
    db.commit()
    return instruments

@router.post("/instruments/", response_model=schemas.InstrumentResponse)
def create_instrument(
    instrument: schemas.InstrumentCreate,
    db: Session = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user) 
):
    
    count = db.query(models.Instrument).filter(
        and_(
            models.Instrument.technician == instrument.technician,
            models.Instrument.calibration_date == instrument.calibration_date
        )
    ).count()
    if count >= 2:
        raise HTTPException(status_code=400, detail="A technician cannot have more than two calibrations on the same day.")

    db_instrument = models.Instrument(**instrument.dict(), manager_id=current_user.id, status="Due Soon")
    db.add(db_instrument)
    db.commit()
    db.refresh(db_instrument)
    return db_instrument

@router.put("/instruments/{instrument_id}/", response_model=schemas.InstrumentResponse)
def update_instrument(
    instrument_id: int,
    instrument: schemas.InstrumentCreate,
    db: Session = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user)
):
    db_instrument = db.query(models.Instrument).filter(
        models.Instrument.id == instrument_id,
        models.Instrument.manager_id == current_user.id
    ).first()
    if not db_instrument:
        raise HTTPException(status_code=404, detail="Instrument not found")
    for field, value in instrument.dict().items():
        setattr(db_instrument, field, value)

    cal_date = db_instrument.calibration_date
    today = dt_date.today()
    if cal_date:
        days_until_due = (cal_date - today).days
        if days_until_due < 0:
            db_instrument.status = "Overdue"
        elif 0 <= days_until_due <= 30:
            db_instrument.status = "Due Soon"
        else:
            db_instrument.status = "OK"
    db.commit()
    db.refresh(db_instrument)
    return db_instrument

@router.delete("/instruments/{instrument_id}/")
def delete_instrument(
    instrument_id: int,
    db: Session = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user)
):
    instrument = db.query(models.Instrument).filter(
        models.Instrument.id == instrument_id,
        models.Instrument.manager_id == current_user.id
    ).first()
    if not instrument:
        raise HTTPException(status_code=404, detail="Instrument not found")
    db.delete(instrument)
    db.commit()
    return {"detail": "Instrument deleted"}

@router.patch("/instruments/{instrument_id}/", response_model=schemas.InstrumentResponse)
def patch_instrument(
    instrument_id: int,
    instrument: InstrumentUpdate,
    db: Session = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user)
):
    db_instrument = db.query(models.Instrument).filter(
        models.Instrument.id == instrument_id,
        models.Instrument.manager_id == current_user.id
    ).first()
    if not db_instrument:
        raise HTTPException(status_code=404, detail="Instrument not found")
    for field, value in instrument.dict(exclude_unset=True).items():
        if field != "complete_calibration":
            setattr(db_instrument, field, value)

    if instrument.complete_calibration:
        today = dt_date.today()
        freq = instrument.frequency if instrument.frequency is not None else db_instrument.frequency
        if freq:
            db_instrument.calibration_date = today + relativedelta(months=int(freq))
        else:
            db_instrument.calibration_date = today
   
    cal_date = db_instrument.calibration_date
    today = dt_date.today()
    if cal_date:
        days_until_due = (cal_date - today).days
        if days_until_due < 0:
            db_instrument.status = "Overdue"
        elif 0 <= days_until_due <= 30:
            db_instrument.status = "Due Soon"
        else:
            db_instrument.status = "OK"
    db.commit()
    db.refresh(db_instrument)
    return db_instrument

# File: C:\Users\MAITHILI\Desktop\calli\Calibration-planner\backend\app\routes\technicians.py


## Chunk 1 (lines 9-14)


```python
def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()
```




---


## Chunk 2 (lines 17-32)


```python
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
```




---


## Chunk 3 (lines 35-39)


```python
def get_technicians(
    db: Session = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user)
):
    return db.query(models.Technician).filter(models.Technician.manager_id == current_user.id).all()
```




---

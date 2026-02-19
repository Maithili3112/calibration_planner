# File: C:\Users\MAITHILI\Desktop\calli\Calibration-planner\backend\app\crud.py


## Chunk 1 (lines 5-6)


```python
def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()
```




---


## Chunk 2 (lines 8-27)


```python
def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = hash_password(user.password)
    db_user = models.User(
        name=user.name,
        email=user.email,
        company=user.company,
        department=user.department,
        role=user.role,
        hashed_password=hashed_password,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
```




---


## Chunk 3 (lines 29-35)


```python
def update_password(db: Session, email: str, new_password: str):
    user = get_user_by_email(db, email)
    if user:
        user.hashed_password = hash_password(new_password)
        db.commit()
        return True
    return False
```




---


## Chunk 4 (lines 36-51)


```python
def create_instrument(db: Session, instrument: schemas.InstrumentCreate, manager_id: int):
    db_instrument = models.Instrument(
        serial_number=instrument.serial_number,
        model=instrument.model,
        manufacturer=instrument.manufacturer,
        department=instrument.department,
        technician=instrument.technician,
        frequency=instrument.frequency,
        calibration_date=instrument.calibration_date,
        notes=instrument.notes,
        manager_id=manager_id,
    )
    db.add(db_instrument)
    db.commit()
    db.refresh(db_instrument)
    return db_instrument
```




---

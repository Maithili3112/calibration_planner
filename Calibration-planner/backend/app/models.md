# File: C:\Users\MAITHILI\Desktop\calli\Calibration-planner\backend\app\models.py


## Chunk 1 (lines 4-13)


```python
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String, unique=True, index=True)
    company = Column(String)
    department = Column(String)
    role = Column(String)
    hashed_password = Column(String)
```




---


## Chunk 2 (lines 15-28)


```python
class Instrument(Base):
    __tablename__ = "instruments"

    id = Column(Integer, primary_key=True, index=True)
    serial_number = Column(String, unique=True, index=True, nullable=False)
    model = Column(String, nullable=False)
    manufacturer = Column(String, nullable=False)
    department = Column(String, nullable=False)
    technician = Column(String, nullable=False)
    frequency = Column(Integer, nullable=False)
    calibration_date = Column(Date, nullable=False)
    notes = Column(String)
    manager_id = Column(Integer, nullable=False)
    status = Column(String, nullable=False, default="Due Soon")
```




---


## Chunk 3 (lines 30-38)


```python
class Technician(Base):
    __tablename__ = "technicians"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    phone = Column(String, unique=True, nullable=False)
    department = Column(String, nullable=False)
    manager_id = Column(Integer, nullable=False)  
```




---

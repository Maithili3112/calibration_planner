# File: C:\Users\MAITHILI\Desktop\calli\Calibration-planner\backend\app\schemas.py


## Chunk 1 (lines 4-36)


```python
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    company: str
    department: str
    role: str
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr

    model_config = {
        "from_attributes": True
    }

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class PasswordReset(BaseModel):
    email: EmailStr
    new_password: str

class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse
```




---


## Chunk 2 (lines 38-73)


```python
class InstrumentCreate(BaseModel):
    serial_number: str
    model: str
    manufacturer: str
    department: str
    technician: str
    frequency: int
    calibration_date: date
    notes: str = ""

class InstrumentResponse(InstrumentCreate):
    id: int
    status: str
    manager_id: int

    model_config = {
        "from_attributes": True
    }

class TechnicianCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    department: str

class TechnicianResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: str
    department: str
    manager_id: int

    model_config = {
        "from_attributes": True
    }
```




---

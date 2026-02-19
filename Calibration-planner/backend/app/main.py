from fastapi import FastAPI, Depends, HTTPException
from pathlib import Path
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from app import database, models, schemas, crud
from app.auth import create_access_token, get_current_user
from app.schemas import LoginResponse, UserResponse
from fastapi.security import OAuth2PasswordBearer
from app.routes import instruments
models.Base.metadata.create_all(bind=database.engine)
from fastapi.staticfiles import StaticFiles
import os
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/signup", response_model=schemas.UserResponse)
def signup(user: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = crud.get_user_by_email(db, user.email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user.password = crud.hash_password(user.password)
    return crud.create_user(db, user)




@app.post("/login", response_model=LoginResponse)
def login(user: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = crud.get_user_by_email(db, user.email)
    
    if not db_user or not crud.verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token(data={"sub": str(db_user.id)})
    user_data = schemas.UserResponse.model_validate(db_user)

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user_data
    }


@app.post("/reset-password")
def reset_password(data: schemas.PasswordReset, db: Session = Depends(get_db)):
    updated = crud.update_password(db, data.email, data.new_password)
    if not updated:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "Password reset successful"}
app.include_router(instruments.router, prefix="/api", tags=["Instruments"])
from app.routes import technicians
app.include_router(technicians.router, prefix="/api", tags=["Technicians"])

frontend_path = Path(__file__).parent.parent.parent / "frontend" / "dist"
frontend_path = frontend_path.resolve()  # get absolute path

app.mount("/", StaticFiles(directory=str(frontend_path), html=True), name="frontend")
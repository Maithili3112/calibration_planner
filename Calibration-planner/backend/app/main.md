# File: C:\Users\MAITHILI\Desktop\calli\Calibration-planner\backend\app\main.py


## Chunk 1 (lines 23-28)


```python
def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()
```




---


## Chunk 2 (lines 31-36)


```python
def signup(user: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = crud.get_user_by_email(db, user.email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user.password = crud.hash_password(user.password)
    return crud.create_user(db, user)
```




---


## Chunk 3 (lines 42-55)


```python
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
```




---


## Chunk 4 (lines 59-63)


```python
def reset_password(data: schemas.PasswordReset, db: Session = Depends(get_db)):
    updated = crud.update_password(db, data.email, data.new_password)
    if not updated:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "Password reset successful"}
```




---

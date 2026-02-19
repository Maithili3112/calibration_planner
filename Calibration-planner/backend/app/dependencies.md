# File: C:\Users\MAITHILI\Desktop\calli\Calibration-planner\backend\app\dependencies.py


## Chunk 1 (lines 8-16)


```python
def get_current_user_id(token: str = Depends(oauth2_scheme)) -> int:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = int(payload.get("sub"))
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token payload")
        return user_id
    except JWTError:
        raise HTTPException(status_code=401, detail="Token is invalid or expired")
```




---

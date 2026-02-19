# File: C:\Users\MAITHILI\Desktop\calli\Calibration-planner\backend\app\database.py


## Chunk 1 (lines 22-27)


```python
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```




---

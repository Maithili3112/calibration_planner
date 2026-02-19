from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
env_path = Path("C:/Users/HARSHA/Desktop/calibrations/backend/app/.env")
load_dotenv(env_path)

database = os.getenv("DATABASE_URL")
if not database:
    # Fallback to SQLite if no DATABASE_URL is provided
    database = "sqlite:///./calibrations.db"

print("DATABASE_URL:", database)
engine = create_engine(database)
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
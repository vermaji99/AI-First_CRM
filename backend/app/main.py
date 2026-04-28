from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import os
from dotenv import load_dotenv

# Load environment variables at the very beginning
load_dotenv()

from .database import engine, Base, get_db, SessionLocal
from .models import interaction as models
from .models import schemas
from .services import crm_service
from .ai.agent import process_chat

print("Starting main...")
# Create tables
Base.metadata.create_all(bind=engine)
print("Tables created.")

# Seed Data
def seed_db():
    print("Seeding DB...")
    db = SessionLocal()
    if db.query(models.HCP).count() == 0:
        hcp1 = models.HCP(name="Dr. Smith", specialty="Oncology", hospital_clinic="City Hospital")
        hcp2 = models.HCP(name="Dr. Sarah Johnson", specialty="Cardiology", hospital_clinic="Heart Center")
        hcp3 = models.HCP(name="Dr. Robert Chen", specialty="Neurology", hospital_clinic="Neurology Institute")
        db.add_all([hcp1, hcp2, hcp3])
        db.commit()
    db.close()
    print("DB Seeded.")

seed_db()

print("Creating FastAPI app...")
app = FastAPI(title="HCP Interaction Logging System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "online", "message": "HCP CRM API"}

@app.get("/hcp", response_model=List[schemas.HCP])
def get_hcps(db: Session = Depends(get_db)):
    return db.query(models.HCP).all()

@app.post("/interaction", response_model=schemas.Interaction)
def create_interaction(interaction: schemas.InteractionCreate, db: Session = Depends(get_db)):
    return crm_service.create_interaction(db, interaction)

@app.get("/interaction", response_model=List[schemas.Interaction])
def read_interactions(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crm_service.get_interactions(db, skip=skip, limit=limit)

@app.put("/interaction/{id}", response_model=schemas.Interaction)
def update_interaction(id: int, interaction: schemas.InteractionUpdate, db: Session = Depends(get_db)):
    db_interaction = crm_service.update_interaction(db, id, interaction)
    if not db_interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return db_interaction

@app.post("/chat-log")
async def chat_log(request: schemas.ChatRequest):
    try:
        response = process_chat(request.message, request.interaction_id)
        return {"response": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    print("Starting Uvicorn...")
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
    print("Uvicorn stopped.")

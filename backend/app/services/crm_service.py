from sqlalchemy.orm import Session
from ..models import interaction as models
from ..models import schemas
from datetime import datetime
import json

def get_hcp_by_name(db: Session, name: str):
    return db.query(models.HCP).filter(models.HCP.name.ilike(f"%{name}%")).first()

def get_interactions(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Interaction).order_by(models.Interaction.created_at.desc()).offset(skip).limit(limit).all()

def create_interaction(db: Session, interaction: schemas.InteractionCreate):
    db_interaction = models.Interaction(**interaction.dict())
    db.add(db_interaction)
    db.commit()
    db.refresh(db_interaction)
    
    # Audit History
    history = models.InteractionHistory(
        interaction_id=db_interaction.id,
        change_type="CREATE",
        new_state=json.loads(json.dumps(interaction.dict(), default=str))
    )
    db.add(history)
    db.commit()
    
    return db_interaction

def update_interaction(db: Session, interaction_id: int, interaction: schemas.InteractionUpdate):
    db_interaction = db.query(models.Interaction).filter(models.Interaction.id == interaction_id).first()
    if not db_interaction:
        return None
    
    prev_state = {c.name: getattr(db_interaction, c.name) for c in db_interaction.__table__.columns}
    
    update_data = interaction.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_interaction, key, value)
    
    db_interaction.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_interaction)
    
    # Audit History
    history = models.InteractionHistory(
        interaction_id=db_interaction.id,
        change_type="UPDATE",
        previous_state=json.loads(json.dumps(prev_state, default=str)),
        new_state=json.loads(json.dumps(update_data, default=str))
    )
    db.add(history)
    db.commit()
    
    return db_interaction

def get_hcp_history(db: Session, hcp_id: int):
    return db.query(models.Interaction).filter(models.Interaction.hcp_id == hcp_id).all()

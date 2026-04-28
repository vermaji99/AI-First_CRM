from sqlalchemy import Column, Integer, String, Date, Time, Text, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database import Base

class HCP(Base):
    __tablename__ = "hcp"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    specialty = Column(String(100), nullable=False)
    hospital_clinic = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    interactions = relationship("Interaction", back_populates="hcp")

class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    hcp_id = Column(Integer, ForeignKey("hcp.id"))
    interaction_date = Column(Date, nullable=False)
    interaction_time = Column(Time)
    interaction_type = Column(String(50), nullable=False) # Meeting, Call, Conference, etc.
    attendees = Column(Text)
    topics_discussed = Column(Text)
    materials_shared = Column(Text)
    samples_distributed = Column(Text)
    sentiment = Column(String(20)) # Positive, Neutral, Negative
    outcomes = Column(Text)
    follow_up_actions = Column(Text)
    ai_suggested_follow_ups = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    hcp = relationship("HCP", back_populates="interactions")
    history = relationship("InteractionHistory", back_populates="interaction")

class InteractionHistory(Base):
    __tablename__ = "interaction_history"

    id = Column(Integer, primary_key=True, index=True)
    interaction_id = Column(Integer, ForeignKey("interactions.id"))
    change_type = Column(String(50)) # CREATE, UPDATE
    previous_state = Column(JSON)
    new_state = Column(JSON)
    changed_at = Column(DateTime, default=datetime.utcnow)

    interaction = relationship("Interaction", back_populates="history")

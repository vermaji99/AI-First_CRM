from pydantic import BaseModel
from datetime import date, datetime, time
from typing import Optional, List

class HCPBase(BaseModel):
    name: str
    specialty: str
    hospital_clinic: str

class HCPCreate(HCPBase):
    pass

class HCP(HCPBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class InteractionBase(BaseModel):
    hcp_id: int
    interaction_date: date
    interaction_time: Optional[time] = None
    interaction_type: str
    attendees: Optional[str] = None
    topics_discussed: Optional[str] = None
    materials_shared: Optional[str] = None
    samples_distributed: Optional[str] = None
    sentiment: Optional[str] = None
    outcomes: Optional[str] = None
    follow_up_actions: Optional[str] = None
    ai_suggested_follow_ups: Optional[str] = None

class InteractionCreate(InteractionBase):
    pass

class InteractionUpdate(InteractionBase):
    hcp_id: Optional[int] = None
    interaction_date: Optional[date] = None
    interaction_type: Optional[str] = None

class Interaction(InteractionBase):
    id: int
    created_at: datetime
    updated_at: datetime
    hcp: HCP

    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    message: str
    interaction_id: Optional[int] = None

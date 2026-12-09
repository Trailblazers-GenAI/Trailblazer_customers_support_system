from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class OrmBase(BaseModel):
    class Config:
        from_attributes = True

class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(OrmBase):
    id: int
    full_name: str
    email: EmailStr
    created_at: datetime

class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None

class CategoryResponse(OrmBase):
    id: int
    name: str
    description: Optional[str] = None

class TicketCreate(BaseModel):
    category: str
    user_id: int
    subject: str
    description: str

class TicketUpdate(BaseModel):
    category_id: Optional[int] = None
    subject: Optional[str] = None
    description: Optional[str] = None

class TicketStatusUpdate(BaseModel):
    status: str  

class TicketResponse(OrmBase):
    id: int
    user_id: int
    category: str
    subject: str
    description: str
    status: str
    created_at: datetime
    updated_at: datetime


class MessageCreate(BaseModel):
    user_id: int
    message: str
    ticket_id: int

class MessageResponse(OrmBase):
    id: int
    ticket_id: int
    user_id: int
    message: str
    created_at: datetime

class TicketHistoryResponse(OrmBase):
    id: int
    ticket_id: int
    changed_by: int
    old_status: str
    new_status: str
    created_at: datetime


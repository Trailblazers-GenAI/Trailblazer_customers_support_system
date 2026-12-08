from fastapi import FastAPI, Depends, status, HTTPException
from database import SessionLocal, engine
from sqlalchemy.orm import Session
from typing import List, Optional
from models import (User, Ticket, TicketCategory, TicketMessage, TicketStatusHistory)
from schemas import (
    UserCreate, UserLogin, UserResponse, CategoryCreate, CategoryResponse,
    TicketCreate, TicketUpdate, TicketStatusUpdate, TicketResponse, MessageCreate, MessageResponse,
    TicketHistoryResponse
)
from auth import hash_password, verify_password, DUMMY_HASH

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user_data: UserCreate, db : Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already exist, try to login")

    hashed = hash_password(user_data.password)
    new_user = User(
        full_name = user_data.full_name,
        email = user_data.email,
        password_hash = hashed
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user
    

@app.post("/login", response_model=UserResponse)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == credentials.email).first()
    
    password_hash = user.password_hash if user else DUMMY_HASH
    valid_password = verify_password(credentials.password, password_hash) 
    if not user or not valid_password:
        raise HTTPException(status_code=401, detail="Invalid Email or Password, try again...")

    return user
    

@app.get("/category", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    categories = db.query(TicketCategory).all()
    return categories

@app.get("/category/{category_id}", response_model=CategoryResponse)
def get_a_category(category_id: int, db : Session = Depends(get_db)):
    category = db.query(TicketCategory).filter(TicketCategory.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    return category

@app.post("/tickets", status_code=status.HTTP_201_CREATED)
def create_tickets(ticket_data: TicketCreate, db : Session = Depends(get_db)):

    new_ticket = Ticket(
        category = ticket_data.category,
        user_id = ticket_data.user_id,
        subject = ticket_data.subject,
        description = ticket_data.description
    )

    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    return {
        "Message": "Ticket created successfully",
        "Ticket-ID": new_ticket.id
    }
    

@app.get("/tickets", response_model=List[TicketResponse])
def get_tickets(user_id: int = None, db : Session = Depends(get_db)):
    
    if user_id:
        tickets = db.query(Ticket).filter(Ticket.user_id == user_id).all()

    else:
        tickets = db.query(Ticket).all()

    if not tickets:
        raise HTTPException(status_code=404, detail="No available ticket for the selected user_id")
    return tickets


@app.get("/tickets/{ticket_id}", response_model=TicketResponse)
def get_A_ticket(ticket_id: int, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if ticket is None:
        raise HTTPException(status_code=404, detail="No available ticket for the selected ticket_id")
    return ticket

@app.patch("/ticket/{ticket_id}", status_code=status.HTTP_200_OK)
def update_ticket(ticket_id: int, ticket_data: TicketUpdate, db : Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if ticket is None:
        raise HTTPException(status_code=404, detail="No available ticket for the selected ticket_id yet")

    for field, value in ticket_data.model_dump(exclude_unset=True).items():
        setattr(ticket, field, value)

    db.commit()
    db.refresh(ticket)
    return ticket


# @app.patch("/ticket/{ticket_id}/status")
# def ticket_status_update(status: TicketStatusUpdate, db: Session = Depends(get_db)):

@app.post("/ticket/{ticket_id}/message", status_code=status.HTTP_201_CREATED)
def create_message(ticket_id: int, user_id: int, message_data: MessageCreate, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    new_message = TicketMessage(
        **message_data.model_dump(),
        ticket_id = ticket_id,
        user_id = user_id
    )
    db.add(new_message)
    db.commit()
    db.refresh(new_message)
    return new_message

@app.get("/ticket/{ticket_id}/message", response_model=List[MessageResponse])
def get_messages(ticket_id: int, db: Session = Depends(get_db)):
    messages = db.query(TicketMessage).filter(TicketMessage.ticket_id == ticket_id).all()
    if not messages:
        raise HTTPException(status_code=404, detail="No message found for this ticket")
    return messages


# @app.put("/users/{user_id}/password")
# def change_password(user_id: int, user_data : PasswordChange, db : Session = Depends(get_db)):
#     user = db.query(User).filter(User.id == user_id).first()
#     if user is None:
#         raise HTTPException(status_code=404, detail="User not found")

#     if not verify_password(user_data.password, user.password_hash):
#         raise HTTPException(status_code=401, detail="Incorrect password")

#     user.password_hash = hash_password(user_data.new_password)

#     db.commit()
#     db.refresh(user)
#     return {"Message":"Password Changed successfully"}


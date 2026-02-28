from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import string
import random

import models
import schemas
import auth
from database import get_db
from utils.notifications import send_client_invitation

router = APIRouter(prefix="/clients", tags=["Clients"])

def generate_temp_password(length=10):
    return ''.join(random.choices(string.ascii_letters + string.digits, k=length))

@router.post("/", response_model=schemas.Client)
def create_client(client: schemas.ClientCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_professional)):
    
    # Subscription Paywall Logic (>1 client requires active plan)
    client_count = db.query(models.Client).filter(models.Client.professional_id == current_user.id).count()
    if client_count >= 1 and not current_user.subscription_active:
        raise HTTPException(status_code=402, detail="Payment Required: Please upgrade to Pro to add more clients.")

    # Check if user already exists
    existing_user = db.query(models.User).filter(models.User.email == client.email).first()
    temp_password = generate_temp_password()
    
    if not existing_user:
        hashed_password = auth.get_password_hash(temp_password)
        existing_user = models.User(
            email=client.email,
            hashed_password=hashed_password,
            name=client.name,
            role="client"
        )
        db.add(existing_user)
        db.commit()
        db.refresh(existing_user)
        
    new_client = models.Client(
        name=client.name,
        email=client.email,
        professional_id=current_user.id,
        user_account_id=existing_user.id
    )
    db.add(new_client)
    db.commit()
    db.refresh(new_client)
    
    send_client_invitation(client.email, current_user.name, temp_password)
    
    return new_client

@router.get("/", response_model=List[schemas.Client])
def read_clients(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_professional)):
    clients = db.query(models.Client).filter(models.Client.professional_id == current_user.id).all()
    return clients

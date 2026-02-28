from fastapi import APIRouter, Depends, HTTPException, UploadFile, File as FastAPIFile
from sqlalchemy.orm import Session
from typing import List
import os
import secrets
from datetime import datetime

import models
import schemas
import auth
from database import get_db
from utils.notifications import send_upload_notification

router = APIRouter(prefix="/files", tags=["Files"])

UPLOAD_DIR = "uploads"
MAX_FREE_FILE_SIZE = 5 * 1024 * 1024 # 5MB

@router.post("/upload/{client_id}", response_model=schemas.File)
async def upload_file(
    client_id: int, 
    file: UploadFile = FastAPIFile(...), 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(auth.get_current_user)
):
    # Verify client exists
    client = db.query(models.Client).filter(models.Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    # Access Control:
    # If Uploader is Professional, they must own the client
    # If Uploader is Client, they must be the linked user account for this client
    if current_user.role == "professional" and client.professional_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to access this client")
    elif current_user.role == "client" and client.user_account_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to access this client")

    # Paywall Logic for File Size > 5MB
    file_content = await file.read()
    size_bytes = len(file_content)
    
    professional = db.query(models.User).filter(models.User.id == client.professional_id).first()
    if size_bytes > MAX_FREE_FILE_SIZE and not professional.subscription_active:
        raise HTTPException(status_code=402, detail="Payment Required: File size exceeds 5MB free limit. The professional must upgrade to Pro.")

    # Save File securely
    safe_filename = secrets.token_hex(8) + "_" + file.filename
    file_path = os.path.join(UPLOAD_DIR, safe_filename)
    
    with open(file_path, "wb") as f:
        f.write(file_content)

    new_file = models.File(
        filename=safe_filename,
        original_filename=file.filename,
        file_path=file_path,
        size_bytes=size_bytes,
        uploader_id=current_user.id,
        client_id=client.id
    )
    db.add(new_file)
    db.commit()
    db.refresh(new_file)

    # Trigger Notification
    # Find professional email if uploaded by client, or client email if uploaded by professional
    if current_user.role == "client":
        send_upload_notification(professional.email, client.name, file.filename)
    else:
        # Mocking notification to client if professional uploaded it (Requirement: global, so just log it)
        send_upload_notification(client.email, professional.name, file.filename)

    return new_file

@router.get("/client/{client_id}", response_model=List[schemas.File])
def list_files(client_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    client = db.query(models.Client).filter(models.Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    if current_user.role == "professional" and client.professional_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    elif current_user.role == "client" and client.user_account_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    files = db.query(models.File).filter(models.File.client_id == client_id).all()
    return files

from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    role: str
    plan_id: Optional[str] = None
    subscription_active: bool = False

    class Config:
        from_attributes = True

# Client Schemas
class ClientBase(BaseModel):
    name: str
    email: EmailStr

class ClientCreate(ClientBase):
    pass

class Client(ClientBase):
    id: int
    professional_id: int
    user_account_id: Optional[int] = None

    class Config:
        from_attributes = True

# File Schemas
class FileBase(BaseModel):
    filename: str
    original_filename: str
    size_bytes: int

class FileCreate(FileBase):
    pass

class File(FileBase):
    id: int
    file_path: str
    uploaded_at: datetime
    uploader_id: int
    client_id: int

    class Config:
        from_attributes = True

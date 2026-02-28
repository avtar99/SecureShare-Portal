from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    name = Column(String)
    role = Column(String, default="professional") # "professional" or "client"
    
    # Provider-specific
    plan_id = Column(String, nullable=True) # If they have an active Razorpay plan
    subscription_active = Column(Boolean, default=False)
    
    # Relationships
    clients = relationship("Client", back_populates="professional", foreign_keys="[Client.professional_id]")
    files_uploaded = relationship("File", back_populates="uploader")

class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    
    professional_id = Column(Integer, ForeignKey("users.id"))
    
    user_account_id = Column(Integer, ForeignKey("users.id"), nullable=True) # Linked User account
    
    professional = relationship("User", back_populates="clients", foreign_keys=[professional_id])
    files = relationship("File", back_populates="client")

class File(Base):
    __tablename__ = "files"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    original_filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    size_bytes = Column(Integer, default=0)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    
    uploader_id = Column(Integer, ForeignKey("users.id"))
    client_id = Column(Integer, ForeignKey("clients.id"))
    
    uploader = relationship("User", back_populates="files_uploaded")
    client = relationship("Client", back_populates="files")

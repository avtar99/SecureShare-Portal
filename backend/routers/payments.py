from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
import razorpay
import os
import hmac
import hashlib

import models
import auth
from database import get_db

router = APIRouter(prefix="/payments", tags=["Payments"])

RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID", "placeholder_key_id")
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET", "placeholder_key_secret")

rzp_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

@router.post("/create-order")
def create_order(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_professional)):
    try:
        # Create a subscription / order for Pro Plan - ₹499
        order_amount = 49900 # in paise
        order_currency = "INR"
        order_receipt = f"rcptid_{current_user.id}"
        
        # If razorpay fails because of placeholder keys, use a mock response for frontend testing
        if RAZORPAY_KEY_ID == "placeholder_key_id":
            return {
                "id": "order_mock123",
                "amount": order_amount,
                "currency": order_currency,
                "receipt": order_receipt,
                "notes": {"user_id": current_user.id},
                "key_id": RAZORPAY_KEY_ID
            }
            
        order = rzp_client.order.create(dict(
            amount=order_amount,
            currency=order_currency,
            receipt=order_receipt,
            notes={"user_id": current_user.id}
        ))
        order['key_id'] = RAZORPAY_KEY_ID
        return order
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/webhook")
async def razorpay_webhook(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    signature = request.headers.get("X-Razorpay-Signature", "")
    
    # Very basic validation (skip if placeholder for local test)
    if RAZORPAY_KEY_SECRET != "placeholder_key_secret":
        try:
            rzp_client.utility.verify_webhook_signature(
                payload.decode("utf-8"), 
                signature, 
                RAZORPAY_KEY_SECRET
            )
        except razorpay.errors.SignatureVerificationError:
            raise HTTPException(status_code=400, detail="Invalid signature")

    data = await request.json()
    event = data.get("event")
    
    # On successful payment, upgrade the professional user
    if event == "payment.captured" or event == "order.paid":
        notes = data.get("payload", {}).get("payment", {}).get("entity", {}).get("notes", {})
        user_id = notes.get("user_id")
        
        if user_id:
            user = db.query(models.User).filter(models.User.id == int(user_id)).first()
            if user:
                user.subscription_active = True
                db.commit()

    return {"status": "ok"}

@router.post("/mock-success")
def mock_payment_success(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_professional)):
    """A debug route strictly for testing the flow without actual Razorpay."""
    current_user.subscription_active = True
    db.commit()
    return {"status": "Subscription Activated"}

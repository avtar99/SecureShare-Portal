import logging

# Simple mock notification system
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def send_upload_notification(professional_email: str, client_name: str, filename: str):
    """
    Simulates sending an email alert when a new document is uploaded.
    """
    subject = f"New Document Uploaded by {client_name}"
    body = f"Client {client_name} has uploaded a new document: {filename}.\nPlease log in to your portal to review it."
    
    logger.info(f"--- MOCK EMAIL ---")
    logger.info(f"To: {professional_email}")
    logger.info(f"Subject: {subject}")
    logger.info(f"Body:\n{body}")
    logger.info(f"------------------")

def send_client_invitation(client_email: str, professional_name: str, temp_password: str):
    """
    Simulates sending an invitation email to a new client.
    """
    subject = f"Invitation to {professional_name}'s Secure Portal"
    body = f"You have been invited by {professional_name}.\nLogin at http://localhost:5173/login\nEmail: {client_email}\nTemporary Password: {temp_password}"
    
    logger.info(f"--- MOCK EMAIL ---")
    logger.info(f"To: {client_email}")
    logger.info(f"Subject: {subject}")
    logger.info(f"Body:\n{body}")
    logger.info(f"------------------")

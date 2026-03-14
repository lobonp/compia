import json
import logging
import smtplib
import urllib.request
from email.message import EmailMessage
from app.core.config import settings


def send_email(to: str, subject: str, body: str):
    if not settings.EMAIL_ENABLED:
        return

    logger = logging.getLogger("app.email")
    try:
        if settings.EMAIL_PROVIDER.lower() == "resend":
            _send_resend(to, subject, body)
            return

        msg = EmailMessage()
        msg["From"] = settings.EMAIL_USER
        msg["To"] = to
        msg["Subject"] = subject
        msg.set_content(body)

        with smtplib.SMTP(settings.EMAIL_HOST, settings.EMAIL_PORT, timeout=10) as server:
            server.starttls()
            server.login(settings.EMAIL_USER, settings.EMAIL_PASSWORD)
            server.send_message(msg)
    except Exception as exc:
        logger.error(f"Email send failed: {exc}")


def _send_resend(to: str, subject: str, body: str) -> None:
    logger = logging.getLogger("app.email")
    if not settings.RESEND_API_KEY or not settings.RESEND_FROM:
        logger.error("Resend not configured: RESEND_API_KEY or RESEND_FROM missing")
        return

    payload = {
        "from": settings.RESEND_FROM,
        "to": [to],
        "subject": subject,
        "text": body,
    }

    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        "https://api.resend.com/emails",
        data=data,
        headers={
            "Authorization": f"Bearer {settings.RESEND_API_KEY}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    with urllib.request.urlopen(req, timeout=10) as resp:
        if resp.status >= 400:
            logger.error(f"Resend error: status={resp.status}")

import hmac

from api.instantdb import get_db
from settings import settings


def create_admin_token(password: str) -> str:
    if not settings.admin_password:
        raise RuntimeError("ADMIN_PASSWORD is missing from the environment")

    if not settings.admin_email:
        raise RuntimeError("ADMIN_EMAIL is missing from the environment")

    if not hmac.compare_digest(password, settings.admin_password):
        raise PermissionError("Invalid admin password")

    return get_db().auth.create_token(email=settings.admin_email)


def verify_admin_token(token: str) -> dict:
    if not settings.admin_email:
        raise RuntimeError("ADMIN_EMAIL is missing from the environment")

    user = get_db().auth.verify_token(token)
    if user.get("email") != settings.admin_email:
        raise PermissionError("Token does not belong to the admin user")

    return user

import asyncio
import logging

from fastapi import APIRouter, HTTPException

from api.auth.schemas import AdminLoginRequest, AdminLoginResponse
from api.auth.service import create_admin_token


logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=AdminLoginResponse)
async def login(payload: AdminLoginRequest) -> AdminLoginResponse:
    try:
        token = await asyncio.to_thread(create_admin_token, payload.password)
    except PermissionError as exc:
        raise HTTPException(status_code=401, detail="Invalid password") from exc
    except Exception as exc:
        logger.exception("Admin login failed")
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    return AdminLoginResponse(token=token)

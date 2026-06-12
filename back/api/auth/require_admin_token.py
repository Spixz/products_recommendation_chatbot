from typing import Annotated
import asyncio
import logging

from fastapi import Header, HTTPException

from api.auth.service import verify_admin_token


logger = logging.getLogger(__name__)


async def require_admin_token(
    authorization: Annotated[str | None, Header()] = None,
) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing admin token")

    token = authorization.removeprefix("Bearer ").strip()
    if not token:
        raise HTTPException(status_code=401, detail="Missing admin token")

    try:
        return await asyncio.to_thread(verify_admin_token, token)
    except PermissionError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Admin token verification failed")
        raise HTTPException(status_code=500, detail=str(exc)) from exc

from typing import Literal

from pydantic import BaseModel


class AdminLoginRequest(BaseModel):
    password: str


class AdminLoginResponse(BaseModel):
    ok: Literal[True] = True
    token: str

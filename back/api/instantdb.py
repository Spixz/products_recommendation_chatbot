from functools import lru_cache

from instantdb import Instant

from settings import settings


@lru_cache(maxsize=1)
def get_db() -> Instant:
    if not settings.instant_app_id:
        env_paths = ", ".join(str(path) for path in settings.loaded_env_paths)
        raise RuntimeError(
            "INSTANT_APP_ID is missing from the environment. "
            f"Loaded env files: {env_paths}"
        )
    if not settings.instant_app_admin_token:
        env_paths = ", ".join(str(path) for path in settings.loaded_env_paths)
        raise RuntimeError(
            "INSTANT_APP_ADMIN_TOKEN is missing from the environment. "
            f"Loaded env files: {env_paths}"
        )

    return Instant(
        app_id=settings.instant_app_id,
        admin_token=settings.instant_app_admin_token,
    )

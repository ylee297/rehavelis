"""Root of the REST API (Django Ninja, D-72). Mounted at /api/v1/."""

from ninja import NinjaAPI

from core.api import router as core_router

api = NinjaAPI(title="Rehavelis API", version="0.1.0")

api.add_router("/", core_router)

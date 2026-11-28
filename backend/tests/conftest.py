import sys
from pathlib import Path
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient

BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.config import get_settings  # noqa: E402
from app.core import supabase as supabase_core  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture(autouse=True)
def _block_external_services(monkeypatch: pytest.MonkeyPatch):
    """Prevent accidental network calls to Supabase or Gemini during tests."""
    for env_var in (
        "SUPABASE_URL",
        "SUPABASE_SERVICE_KEY",
        "GEMINI_API_KEY",
        "GEMINI_MODEL",
    ):
        monkeypatch.setenv(env_var, "")

    get_settings.cache_clear()
    supabase_core.get_supabase.cache_clear()
    monkeypatch.setattr(
        supabase_core,
        "get_supabase",
        MagicMock(side_effect=RuntimeError("Supabase must be mocked in tests")),
    )
    yield
    get_settings.cache_clear()


@pytest.fixture()
def client() -> TestClient:
    """Provide a FastAPI TestClient for backend endpoint tests."""
    with TestClient(app) as test_client:
        yield test_client

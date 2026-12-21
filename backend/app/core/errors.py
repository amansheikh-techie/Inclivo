from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded
from starlette.exceptions import HTTPException as StarletteHTTPException

STATUS_CODE_MAP = {
    400: "BAD_REQUEST",
    401: "UNAUTHORIZED",
    403: "FORBIDDEN",
    404: "NOT_FOUND",
    409: "CONFLICT",
    413: "PAYLOAD_TOO_LARGE",
    422: "VALIDATION_ERROR",
    429: "RATE_LIMITED",
}


def _error_response(status_code: int, code: str, message: str) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content={"error": {"code": code, "message": message}},
    )


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(StarletteHTTPException)
    async def http_exception_handler(_: Request, exc: StarletteHTTPException):
        if exc.status_code == 503:
            message = (
                str(exc.detail)
                if isinstance(exc.detail, str) and exc.detail.strip()
                else "Service temporarily unavailable. Please try again shortly."
            )
            return _error_response(503, "SERVICE_UNAVAILABLE", message)

        if exc.status_code >= 500:
            return _error_response(exc.status_code, "INTERNAL_ERROR", "Internal server error")

        if isinstance(exc.detail, dict):
            code = str(exc.detail.get("code") or STATUS_CODE_MAP.get(exc.status_code, "HTTP_ERROR"))
            message = str(exc.detail.get("message") or "Request failed")
            return _error_response(exc.status_code, code, message)

        code = STATUS_CODE_MAP.get(exc.status_code, "HTTP_ERROR")
        message = str(exc.detail) if exc.detail else "Request failed"
        return _error_response(exc.status_code, code, message)

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(_: Request, exc: RequestValidationError):
        first = exc.errors()[0] if exc.errors() else None
        msg = str(first.get("msg", "Invalid request")) if isinstance(first, dict) else "Invalid request"
        return _error_response(422, "VALIDATION_ERROR", msg)

    @app.exception_handler(RateLimitExceeded)
    async def rate_limit_handler(_: Request, __: RateLimitExceeded):
        return _error_response(
            429,
            "RATE_LIMITED",
            "Too many requests. Please wait a moment and try again.",
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(_: Request, __: Exception):
        return _error_response(500, "INTERNAL_ERROR", "Internal server error")

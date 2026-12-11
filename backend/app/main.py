"""FastAPI application factory."""
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.exceptions import AppError
from app.routers import auth, bookings, events


def _describe(error: dict) -> str:
    """Turn one pydantic error into e.g. 'tickets: Input should be greater than or equal to 1'."""
    # loc looks like ("body", "tickets") or ("path", "booking_id"); drop the location prefix.
    path = ".".join(str(part) for part in error["loc"] if part not in ("body", "query", "path"))
    message = error["msg"].removeprefix("Value error, ")
    return f"{path}: {message}" if path else message


def create_app() -> FastAPI:
    app = FastAPI(title="Event Ticket Booking API")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173"],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.exception_handler(AppError)
    async def handle_app_error(_: Request, exc: AppError) -> JSONResponse:
        return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})

    app.include_router(auth.router)
    app.include_router(events.router)
    app.include_router(bookings.router)
    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
        detail = "; ".join(_describe(error) for error in exc.errors())
        return JSONResponse(status_code=422, content={"detail": detail})

    return app


app = create_app()

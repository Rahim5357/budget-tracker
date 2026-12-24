from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from database import engine
from database_models import Base
from models import ApiResponse
from routers import alerts, budgets, categories, transactions, reports, dashboard


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create database tables on startup if they don't exist yet
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(lifespan=lifespan)

# Allow the React (Vite) frontend to call this API from the browser
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def error_response(status_code: int, message: str, data=None) -> JSONResponse:
    """Build an error response in the standard ApiResponse shape."""
    body = ApiResponse(status="error", message=message, isError=True, data=data)
    return JSONResponse(status_code=status_code, content=body.model_dump(mode="json"))


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    return error_response(exc.status_code, str(exc.detail))


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    # Return which fields are invalid and why
    errors = [
        {"field": ".".join(str(p) for p in err["loc"][1:]), "message": err["msg"]}
        for err in exc.errors()
    ]
    return error_response(422, "Validation failed", errors)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    return error_response(500, "Internal server error")


@app.get("/", response_model=ApiResponse[str])
def read_root():
    return ApiResponse(status="success", message="API is running", isError=False, data="Hello, World!")


# Each feature's endpoints live in their own file under routers/
app.include_router(transactions.router)
app.include_router(budgets.router)
app.include_router(categories.router)
app.include_router(alerts.router)
app.include_router(reports.router)
app.include_router(dashboard.router)
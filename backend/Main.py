from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import select
from sqlalchemy.orm import Session
from starlette.exceptions import HTTPException as StarletteHTTPException

from database import engine, get_db
from database_models import Base, TransactionDB, BudgetDB
from models import ApiResponse, TransactionCreate, Transactions
from models import BudgetCreate, Budget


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


@app.get("/transactions", response_model=ApiResponse[list[Transactions]])
def get_transactions(db: Session = Depends(get_db)):
    # Newest transactions first
    rows = db.scalars(select(TransactionDB).order_by(TransactionDB.date.desc())).all()
    return ApiResponse(
        status="success",
        message="Transactions fetched successfully",
        isError=False,
        data=[Transactions.model_validate(row) for row in rows],
    )


@app.post("/transaction", response_model=ApiResponse[Transactions], status_code=201)
def create_transaction(transaction_data: TransactionCreate, db: Session = Depends(get_db)):
    # The database model generates the UUID id
    new_transaction = TransactionDB(**transaction_data.model_dump())
    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)
    return ApiResponse(
        status="success",
        message="Transaction created successfully",
        isError=False,
        data=Transactions.model_validate(new_transaction),
    )



# Budgets

@app.get("/budgets", response_model=ApiResponse[list[Budget]])
def get_budgets(db: Session = Depends(get_db)):
    rows = db.scalars(select(BudgetDB)).all()
    return ApiResponse(
        status="success",
        message="Budgets fetched successfully",
        isError=False,
        data=[Budget.model_validate(row) for row in rows],
    )


@app.post("/budget", response_model=ApiResponse[Budget], status_code=201)
def create_budget(budget_data: BudgetCreate, db: Session = Depends(get_db)):
    new_budget = BudgetDB(**budget_data.model_dump())
    db.add(new_budget)
    db.commit()
    db.refresh(new_budget)
    return ApiResponse(
        status="success",
        message="Budget created successfully",
        isError=False,
        data=Budget.model_validate(new_budget),
    )

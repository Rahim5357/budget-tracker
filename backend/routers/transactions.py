from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from database_models import TransactionDB
from models import ApiResponse, TransactionCreate, Transactions

# An APIRouter is a mini app: endpoints are declared on it like on `app`,
# then Main.py plugs it in with app.include_router(router).
# `tags` groups these endpoints under "Transactions" on the /docs page.
router = APIRouter(tags=["Transactions"])


@router.get("/transactions", response_model=ApiResponse[list[Transactions]])
def get_transactions(db: Session = Depends(get_db)):
    # Newest transactions first
    rows = db.scalars(select(TransactionDB).order_by(TransactionDB.date.desc())).all()
    return ApiResponse(
        status="success",
        message="Transactions fetched successfully",
        isError=False,
        data=[Transactions.model_validate(row) for row in rows],
    )


@router.post("/transaction", response_model=ApiResponse[Transactions], status_code=201)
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

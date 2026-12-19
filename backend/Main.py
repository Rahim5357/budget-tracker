from uuid import uuid4

from fastapi import FastAPI
from models import TransactionCreate, Transactions

app = FastAPI()

transaction = [
    Transactions(
        id=uuid4(),
        type="income",
        date="2023-01-01",
        description="Salary",
        category="Job",
        payment_method="Bank Transfer",
        amount=5000.00,
        repeat="monthly",
        receipt="receipt_1.pdf",
        notes="January salary"),
    Transactions(
        id=uuid4(),
        type="expense",
        date="2023-01-02",
        description="Groceries",
        category="Food",
        payment_method="Credit Card",
        amount=200.00,
        repeat="weekly",
        receipt="receipt_2.pdf",
        notes="Weekly grocery shopping")
]

@app.get("/")
def read_root():
    return "Hello, World!"

@app.get("/transactions", response_model=list[Transactions])
def get_transactions():
    # Placeholder for fetching transactions logic
    return transaction;

@app.post("/transaction", response_model=Transactions)
def create_transaction(transaction_data: TransactionCreate):
    new_transaction = Transactions(id=uuid4(), **transaction_data.model_dump())
    transaction.append(new_transaction)
    return new_transaction
 
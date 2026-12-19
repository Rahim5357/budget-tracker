import datetime
from uuid import UUID

from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict

T = TypeVar("T")


class TransactionCreate(BaseModel):
    """Fields the client sends when creating a transaction (no id)."""

    type: str
    date: datetime.date
    description: str
    category: str
    payment_method: str
    amount: float
    repeat: str
    receipt: str | None = None
    notes: str | None = None


class Transactions(TransactionCreate):
    """A stored transaction, with a server-generated UUID."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID


class ApiResponse(BaseModel, Generic[T]):
    """Standard shape for every API response."""

    status: str  # "success" or "error"
    message: str
    isError: bool
    data: T | None = None

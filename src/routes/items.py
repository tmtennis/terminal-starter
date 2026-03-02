"""Example CRUD router for items."""

import logging
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from db import list_items, insert_item, delete_item_by_id, init_db

logger = logging.getLogger(__name__)

router = APIRouter()

# Initialize table on import
try:
    init_db()
except Exception as e:
    logger.warning(f"DB init skipped: {e}")


class CreateItemRequest(BaseModel):
    name: str
    status: str = "pending"


@router.get("/items")
async def get_items(limit: int = 50, offset: int = 0):
    """List all items."""
    items = list_items(limit=limit, offset=offset)
    return {"items": items}


@router.post("/items")
async def create_item(req: CreateItemRequest):
    """Create a new item."""
    try:
        item_id = insert_item(name=req.name, status=req.status)
        return {"id": item_id}
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.delete("/items/{item_id}")
async def delete_item(item_id: int):
    """Delete an item by ID."""
    deleted = delete_item_by_id(item_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"deleted": True}

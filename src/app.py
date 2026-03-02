"""FastAPI entry point for Vercel Python runtime."""

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.health import router as health_router
from routes.items import router as items_router

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s: %(message)s",
)

app = FastAPI(
    title="Terminal Starter API",
    docs_url="/api/py/docs",
    openapi_url="/api/py/openapi.json",
)

# CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers under /api/py prefix
app.include_router(health_router, prefix="/api/py")
app.include_router(items_router, prefix="/api/py")

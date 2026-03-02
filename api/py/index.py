"""Vercel serverless function entry point.

Vercel discovers this file and uses it as the Python function handler.
The FastAPI app from src/app.py is imported and served.
"""

import sys
import os

# Ensure src/ is on the Python path so all existing imports work
src_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "src")
if src_dir not in sys.path:
    sys.path.insert(0, src_dir)

from app import app  # noqa: E402

"""Create all tables (development). For production use Alembic migrations."""
import asyncio
import sys
from pathlib import Path

# Add backend root to path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.core.config import get_settings
from app.core.database import Base, engine, AsyncSessionLocal


async def init():
    settings = get_settings()
    # Use sync engine for create_all; SQLAlchemy 2.0 can run DDL with run_sync
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("Tables created successfully.")
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(init())

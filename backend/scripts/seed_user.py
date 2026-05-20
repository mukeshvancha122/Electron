"""Seed a default user for development."""
import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.core.database import AsyncSessionLocal
from app.core.security import get_password_hash
from app.models.user import User
from app.utils import generate_id


async def seed():
    async with AsyncSessionLocal() as db:
        from sqlalchemy import select
        result = await db.execute(select(User).where(User.email == "admin@shelterpr.com"))
        if result.scalar_one_or_none():
            print("Admin user already exists.")
            return
        user = User(
            id=generate_id(),
            email="admin@shelterpr.com",
            name="Admin",
            hashed_password=get_password_hash("admin123"),
            is_active=True,
        )
        db.add(user)
        await db.commit()
        print("Created user: admin@shelterpr.com / admin123")


if __name__ == "__main__":
    asyncio.run(seed())

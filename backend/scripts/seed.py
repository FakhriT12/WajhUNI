import argparse
import asyncio
import json
from pathlib import Path
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.config import settings
from app.core.database import AsyncSessionLocal
from app.models.models import EmailDomain, University
import asyncio
import sys

if sys.platform.startswith("win"):
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
UNIVERSITIES_FILE = (
    Path(__file__).resolve().parent.parent / "data" / "universities.json"
)
UNIVERSITY_FIELDS = (
    "name_fr",
    "name_ar",
    "acronym",
    "type",
    "governorate",
    "neighborhood",
    "address",
    "latitude",
    "longitude",
    "nearest_transport",
    "website_url",
    "description",
)


async def seed_universities(
    session_factory: async_sessionmaker[AsyncSession] = AsyncSessionLocal,
    *,
    force: bool = False,
) -> tuple[int, int]:
    if settings.ENVIRONMENT != "development" and not force:
        raise RuntimeError(
            "Seeding is allowed only in development; pass --force to override."
        )

    with UNIVERSITIES_FILE.open(encoding="utf-8") as data_file:
        universities: list[dict[str, Any]] = json.load(data_file)

    created = 0
    updated = 0
    async with session_factory() as session:
        for data in universities:
            university_values = {
                field: data[field]
                for field in UNIVERSITY_FIELDS
            }
            university = await session.scalar(
                select(University).where(
                    University.acronym == data["acronym"]
                )
            )
            if university is None:
                university = University(**university_values)
                session.add(university)
                await session.flush()
                created += 1
            else:
                for field, value in university_values.items():
                    setattr(university, field, value)
                updated += 1

            for domain_name in data["email_domains"]:
                domain = await session.scalar(
                    select(EmailDomain).where(
                        EmailDomain.domain == domain_name
                    )
                )
                if domain is None:
                    session.add(
                        EmailDomain(
                            university_id=university.id,
                            domain=domain_name,
                            is_active=True,
                        )
                    )
                    created += 1
                else:
                    domain.university_id = university.id
                    domain.is_active = True
                    updated += 1

        await session.commit()

    return created, updated


async def main(force: bool = False) -> None:
    created, updated = await seed_universities(force=force)
    print(f"Seed complete: created {created}, updated {updated}.")


def cli() -> None:
    parser = argparse.ArgumentParser(description="Seed university reference data.")
    parser.add_argument(
        "--force",
        action="store_true",
        help="allow seeding when ENVIRONMENT is not development",
    )
    args = parser.parse_args()
    asyncio.run(main(force=args.force))


if __name__ == "__main__":
    cli()
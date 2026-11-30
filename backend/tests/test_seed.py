import json

import pytest
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncEngine, async_sessionmaker

from app.core.config import settings
from app.models.models import EmailDomain, University
from scripts import seed


@pytest.mark.asyncio
async def test_seeding_twice_updates_universities_and_email_domains(
    engine: AsyncEngine,
    monkeypatch: pytest.MonkeyPatch,
    tmp_path,
) -> None:
    monkeypatch.setattr(settings, "ENVIRONMENT", "development")
    data_file = tmp_path / "universities.json"
    initial_data = [
        {
            "acronym": "SEEDTEST",
            "name_fr": "Université de test",
            "name_ar": "جامعة اختبار",
            "type": "public",
            "governorate": "Tunis",
            "neighborhood": None,
            "address": None,
            "latitude": None,
            "longitude": None,
            "nearest_transport": None,
            "website_url": None,
            "description": None,
            "email_domains": ["student.example.test"],
            "email_domains_todo": "TODO: test-only domain",
        }
    ]
    data_file.write_text(
        json.dumps(initial_data),
        encoding="utf-8",
    )
    monkeypatch.setattr(seed, "UNIVERSITIES_FILE", data_file)
    session_factory = async_sessionmaker(engine, expire_on_commit=False)

    created, updated = await seed.seed_universities(session_factory)
    assert (created, updated) == (2, 0)

    initial_data[0]["name_fr"] = "Université de test mise à jour"
    data_file.write_text(
        json.dumps(initial_data),
        encoding="utf-8",
    )
    async with session_factory() as session:
        domain = await session.scalar(
            select(EmailDomain).where(
                EmailDomain.domain == "student.example.test"
            )
        )
        assert domain is not None
        domain.is_active = False
        await session.commit()

    created, updated = await seed.seed_universities(session_factory)

    assert (created, updated) == (0, 2)
    async with session_factory() as session:
        university_count = await session.scalar(
            select(func.count()).select_from(University)
        )
        domain_count = await session.scalar(
            select(func.count()).select_from(EmailDomain)
        )
        university = await session.scalar(
            select(University).where(University.acronym == "SEEDTEST")
        )
        domain = await session.scalar(
            select(EmailDomain).where(
                EmailDomain.domain == "student.example.test"
            )
        )

    assert university_count == 1
    assert domain_count == 1
    assert university is not None
    assert university.name_fr == "Université de test mise à jour"
    assert domain is not None
    assert domain.is_active is True

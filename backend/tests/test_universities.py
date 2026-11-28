from uuid import uuid4

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncEngine, async_sessionmaker

from app.models.models import RatingSubmission, University, User

UNIVERSITIES_URL = "/api/v1/universities"


@pytest.mark.asyncio
async def test_list_universities_returns_empty_list_when_unseeded(
    client: AsyncClient,
) -> None:
    response = await client.get(UNIVERSITIES_URL)

    assert response.status_code == 200
    assert response.json() == []


@pytest.mark.asyncio
async def test_list_universities_returns_seeded_university(
    client: AsyncClient,
    seeded_university: University,
) -> None:
    response = await client.get(UNIVERSITIES_URL)

    assert response.status_code == 200
    assert response.json() == [
        {
            "id": str(seeded_university.id),
            "name_ar": seeded_university.name_ar,
            "name_fr": seeded_university.name_fr,
            "acronym": seeded_university.acronym,
            "type": "public",
            "governorate": "Tunis",
            "review_count": 0,
        }
    ]


@pytest.mark.asyncio
async def test_list_universities_rejects_page_sizes_over_100(
    client: AsyncClient,
) -> None:
    limit_response = await client.get(UNIVERSITIES_URL, params={"limit": 101})
    page_size_response = await client.get(
        UNIVERSITIES_URL,
        params={"page_size": 101},
    )

    assert limit_response.status_code == 422
    assert page_size_response.status_code == 422


@pytest.mark.asyncio
async def test_list_universities_filters_and_paginates_deterministically(
    client: AsyncClient,
    engine: AsyncEngine,
    seeded_university: University,
) -> None:
    universities = [
        University(
            name_ar="جامعة ألفا",
            name_fr="Alpha University",
            acronym="ALPHA",
            type="public",
            governorate="Tunis",
        ),
        University(
            name_ar="جامعة بيتا",
            name_fr="Beta University",
            acronym="BETA",
            type="public",
            governorate="Tunis",
        ),
        University(
            name_ar="جامعة جاما",
            name_fr="Gamma University",
            acronym="GAMMA",
            type="private",
            governorate="Sousse",
        ),
    ]
    session_factory = async_sessionmaker(engine, expire_on_commit=False)
    async with session_factory() as session:
        session.add_all(universities)
        await session.commit()

    params = {
        "type": "public",
        "governorate": "Tunis",
        "page_size": 1,
    }
    first_page = await client.get(UNIVERSITIES_URL, params={**params, "page": 1})
    second_page = await client.get(UNIVERSITIES_URL, params={**params, "page": 2})

    assert first_page.status_code == 200
    assert second_page.status_code == 200
    assert first_page.json()[0]["acronym"] == "ALPHA"
    assert second_page.json()[0]["acronym"] == "BETA"

    filtered = await client.get(
        UNIVERSITIES_URL,
        params={"search": "alpha", "type": "public"},
    )
    assert [item["acronym"] for item in filtered.json()] == ["ALPHA"]


@pytest.mark.asyncio
async def test_get_university_returns_details(
    client: AsyncClient,
    seeded_university: University,
) -> None:
    response = await client.get(f"{UNIVERSITIES_URL}/{seeded_university.id}")

    assert response.status_code == 200
    body = response.json()
    assert body["id"] == str(seeded_university.id)
    assert body["acronym"] == seeded_university.acronym
    assert body["is_active"] is True
    assert body["review_count"] == 0


@pytest.mark.asyncio
async def test_get_university_counts_only_approved_reviews(
    client: AsyncClient,
    engine: AsyncEngine,
    seeded_university: University,
) -> None:
    session_factory = async_sessionmaker(engine, expire_on_commit=False)
    async with session_factory() as session:
        users = [
            User(
                full_name="University Read Test",
                email=f"university-read-{uuid4().hex}@example.test",
                password_hash="unused-test-hash",
                university_id=seeded_university.id,
            )
            for _ in range(2)
        ]
        session.add_all(users)
        await session.flush()
        session.add_all(
            [
                RatingSubmission(
                    user_id=users[0].id,
                    university_id=seeded_university.id,
                    moderation_status="approved",
                ),
                RatingSubmission(
                    user_id=users[1].id,
                    university_id=seeded_university.id,
                    moderation_status="pending",
                ),
            ]
        )
        await session.commit()

    response = await client.get(f"{UNIVERSITIES_URL}/{seeded_university.id}")

    assert response.status_code == 200
    assert response.json()["review_count"] == 1


@pytest.mark.asyncio
async def test_get_university_returns_404_for_missing_id(
    client: AsyncClient,
) -> None:
    response = await client.get(f"{UNIVERSITIES_URL}/{uuid4()}")

    assert response.status_code == 404
    assert response.json()["detail"] == "University not found."

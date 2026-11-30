# Learning Log

## Part A: Pytest Auth Test Suite & Isolation

The auth tests use the shared fixtures from `conftest.py` as the boundary between test state and developer services:

- `client` sends async requests through the FastAPI app configured for tests.
- `engine` provides the test database for preparing and checking rows. Direct database setup and assertions use this engine rather than the development `wajhuni` database.
- `redis_test` is the test Redis connection used by the app for refresh-token state; refresh tests inspect it rather than touching Redis DB 0.
- `seeded_university` supplies the test university and its allowed `tbs.u-tunis.tn` email domain, so registrations and users have a known, test-owned university context.

Each test follows Arrange, Act, Assert (AAA): Arrange creates the unique user, token, or request data it needs; Act calls the route; Assert checks its status, response fields, or persisted state. Unique email addresses and fixture-owned database/Redis state keep tests from relying on data created by another test.

When verification state is needed, seed a pending user and the hash of a known verification token directly through `engine`, then assert the resulting database state. This is less brittle than scraping `stdout`: log wording, formatting, and whether development logging is enabled are incidental, while the database record and endpoint response are the actual contract under test.

## Part B: Universities Read API (`GET /universities` & `GET /universities/{id}`)

The universities list supports filtering by type and governorate, text search, and page-based pagination. Results are ordered by the French name and then the unique university ID, so records with equal names still have a deterministic order across pages. Both `limit` and its `page_size` alternative have a maximum of 100; bounding page sizes prevents a single request from returning an unnecessarily large result set and consuming excessive database time and memory.

The detail endpoint returns `404 Not Found` when the requested university ID does not exist: a missing resource is different from a successful response with empty or fabricated details. Pydantic response schemas define the public shape of both endpoints, including which university fields are exposed and their types, rather than returning raw ORM objects. The approved-review aggregate is coalesced to `0`, so universities with no approved submissions have a safe integer count instead of a missing or null value.

## Slice 1: Idempotent Seeding & Real Tunis University Data

The seeder's natural keys are the unique `universities.acronym` and `email_domains.domain` columns. Re-running the seed can therefore find and update the same logical records instead of inserting duplicates. A Python select-then-insert/update is straightforward with the project's async SQLAlchemy sessions and keeps each row's changes clear, but concurrent seed processes could both observe a missing row; the database uniqueness constraint remains the final safeguard. PostgreSQL `INSERT ... ON CONFLICT DO UPDATE` performs the upsert atomically in the database and handles that race directly, but couples this seed to PostgreSQL-specific statements. The seeder performs all data work in one session and commits once after every university and domain is processed: any error before that commit rolls back the transaction instead of leaving a partially seeded dataset.

University records live in `backend/data/universities.json`, separate from `backend/scripts/seed.py`, so data corrections can be reviewed and updated without editing executable logic. Domain strings that have not been verified as student addresses carry an explicit TODO in the data; contact addresses alone do not prove student email-domain ownership. The script refuses to run unless `ENVIRONMENT` is `development`, with an explicit `--force` escape hatch for intentional use elsewhere, reducing the risk of changing a non-development database by mistake.

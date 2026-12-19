# FastAPI and PostgreSQL

Use the [common Python rules](../python-modular-vsa.md) and the [validator-readable configuration](profile.yaml) alongside this profile.

- The primary ASGI entry point is in `app/main.py`. Use `APIRouter` for slices with HTTP delivery, and register only the routers assigned to the host. If an edge host exists, its ASGI application in `app/edge.py` exposes partner contracts separately.
- Pydantic is used for HTTP delivery input and output validation. Do not couple inter-module contracts or domain models to ORM or HTTP models. FastAPI dependency injection is performed at the delivery boundary and application composition root.
- SQLAlchemy mappings and repositories live in `infrastructure/persistence/` of the owning module. Define table schemas explicitly. Connection settings and secrets come from the deployment environment. The transaction boundary keeps domain state persistence and the Outbox atomic.
- Alembic loads module metadata and PostgreSQL schemas explicitly at the project level. Revisions create schemas and parent tables first, then dependent tables and FKs. Record revision ordering according to dependencies. Running `alembic upgrade head` is a separate migration job.
- Write route tests, import-boundary tests, and domain rule tests separately. Worker-only slices and internal edge slices must not be added to the public router.

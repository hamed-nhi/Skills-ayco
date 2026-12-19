# Output Alignment with Python Profiles

- The YAML model is the structural reference, and the validator generates the file tree, scaffolding steps, and feature documentation from it.
- The FastAPI profile uses APIRouter, Pydantic, SQLAlchemy, and Alembic.
- The Django profile uses apps, URLConf, Django REST Framework, ORM, and Django migrations.
- Logical YAML IDs and layer ordering remain consistent with previous outputs. Python paths and files are created in `snake_case`.
- Domain models and state machines are independent of HTTP and ORM. Worker slices are registered only in the background processor, and domain edge slices are invoked from contracts.
- The implementation team aligns import boundary tests, per-host routing, and migration ordering with the model. The skill renderer generates architecture docs and setup steps.

For details, read the [FastAPI profile](../profiles/python-fastapi-modular-vsa/profile.md) and the [Django profile](../profiles/python-django-modular-vsa/profile.md).

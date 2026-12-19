# Django and PostgreSQL

Use the [common Python rules](../python-modular-vsa.md) and the [validator-readable configuration](profile.yaml) alongside this profile.

- Each module is a Python app under `src/` with an `AppConfig` and explicit registration in `INSTALLED_APPS`. `config/urls.py` only composes the routes of the primary host. The Django REST Framework serializer, view, and router or URL pattern live at the delivery boundary of each slice.
- For the edge host, register a separate URLConf `config/edge_urls.py` as `ROOT_URLCONF` in the edge ASGI entry settings. Panel and Admin routes must not be included in the edge URLConf. Use Django Admin only when needed and with explicit ownership and access control on the primary host.
- Django ORM models and PostgreSQL mappings live in the owning app. Keep the domain independent, and use `transaction.atomic()` in the application or infrastructure layer to persist state changes and the Outbox atomically.
- Each app's schema must be created before the table creation migration. In PostgreSQL, register explicit `db_table` mapping with a schema-qualified name such as `'"orders"."orders"'` and a schema-creation migration. Keep external references as IDs in the domain model. Register cross-schema FKs in an explicit PostgreSQL migration with `ON DELETE RESTRICT` and a dependency on the producing migration. Django's deletion policy alone does not replace database constraints.
- Run `python manage.py makemigrations` after completing models to generate revisions, and `python manage.py migrate` in a separate migration job. Ordering comes from the cross-app migration DAG. In PostgreSQL integration tests, verify schemas, FKs, and migrating from an empty database.
- Run the worker separately from ASGI. Do not register job routes or internal contract operations in URLConf.

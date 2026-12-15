# مالکیت موجودیت‌ها و ایزوله‌سازی پایگاه داده (Entity Ownership & Database Isolation)

> **منبع حقیقت:** `docs/architecture/architecture.model.yaml`
> **قواعد غیرقابل مذاکره:**
> - هر موجودیت و هر جدول دقیقاً یک ماژول مالک دارد (تک‌نویسنده). هیچ ماژول دیگری حق `WRITE` یا `JOIN` مستقیم به جدول آن را ندارد.
> - ارجاع به موجودیت ماژول دیگر در کد فقط با `UUID` خام و خواندن اطلاعات آن فقط از طریق `contracts/` ماژول مالک انجام می‌شود.
> - هر ماژول دارای داده یک schema اختصاصی هم‌نام ماژول دارد. نگاشت ORM و مالکیت migration را مطابق پروفایل ثبت کن. FastAPI از revisionهای Alembic با ترتیب وابستگی استفاده می‌کند و Django از migrationهای app با وابستگی بین appها.
> - اجرای migration در زمان بالا آمدن API ممنوع است و فقط توسط `migrator` به ترتیب لایهٔ توپولوژیک انجام می‌شود.

---

## ۱. ماتریس مالکیت یکتای موجودیت‌ها و جداول

| ماژول مالک | Schema | نام جدول (`snake_case`) | موجودیت دامنه (Python) | نوع | وضعیت | توضیح / Invariant اصلی | منبع |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `Catalog` | `catalog` | `catalog_items` | `CatalogItem` | `AggregateRoot` | `Confirmed` | `{کد یکتا}` | `{Brief#2}` |
| `Orders` | `orders` | `orders` | `Order` | `AggregateRoot` | `Confirmed` | `{ارجاع معتبر به قلم + State Machine}` | `{Brief#3}` |
| `Orders` | `orders` | `outbox_messages` | `OrdersOutboxMessage` | `Outbox` | `Confirmed` | `{صف اتمیک رخدادها}` | `{ADR-0001}` |

---

## ۲. ترتیب اجباری Migration و نگاشت Schemaها

| ترتیب توپولوژیک (لایه) | ماژول | Schema (`snake_case`) | `نگاشت ORM` | schema اتصال PostgreSQL | جداول مالکیت‌دار |
| ---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `Catalog` | `catalog` | `Catalog ORM mapping` | `catalog schema` | `catalog_items` |
| 2 | `Orders` | `orders` | `Orders ORM mapping` | `orders schema` | `orders`, `outbox_messages` |

---

## ۳. کلیدهای خارجی بین‌schema (Cross-Schema Foreign Keys)

> - جهت FK فقط از لایهٔ بالاتر به لایهٔ پایین‌تر.
> - `ON DELETE CASCADE` بین‌ماژولی ممنوع است؛ همیشه `RESTRICT`.
> - وجود FK فیزیکی مجوز `JOIN` یا `WRITE` در کد نیست.

| از جدول (ستون) | به جدول (ستون) | لایه مبدأ → مقصد | رفتار حذف | دلیل |
| :--- | :--- | :---: | :---: | :--- |
| `orders.orders` (`catalog_item_id`) | `catalog.catalog_items` (`id`) | 2 → 1 | `RESTRICT` | `{تضمین یکپارچگی ارجاعی}` |

---

## ۴. ماژول‌های بدون دادهٔ عمدی (Intentional Data-Less Modules)

| ماژول | توجیه نبود Schema | منبع داده (Read Contracts / Commands / Events) |
| :--- | :--- | :--- |
| `PartnerGateway` | `{ماژول لبه؛ دادهٔ دامنه‌ای ندارد}` | `CatalogQueries`, `OrderCommands` |

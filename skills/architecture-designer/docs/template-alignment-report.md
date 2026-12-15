# هم‌ترازی خروجی با پروفایل‌های Python

- مدل YAML مرجع ساختار است و اعتبارسنج، درخت فایل، مراحل اسکلت و مستندات ویژگی را از آن تولید می‌کند.
- پروفایل FastAPI از APIRouter، Pydantic، SQLAlchemy و Alembic استفاده می‌کند.
- پروفایل Django از app، URLConf، Django REST Framework، ORM و migrationهای Django استفاده می‌کند.
- شناسه‌های منطقی YAML و ترتیب لایه‌ها با خروجی‌های پیشین همخوان می‌مانند. مسیرها و فایل‌های پایتون با snake_case ساخته می‌شوند.
- مدل‌های دامنه و ماشین حالت مستقل از HTTP و ORM هستند. اسلایس worker فقط در پردازشگر پس‌زمینه ثبت می‌شود و اسلایس edge دامنه از قرارداد فراخوانده می‌شود.
- تیم پیاده‌سازی تست‌های مرز import، مسیریابی هر هاست و ترتیب migration را با مدل تطبیق می‌دهد. رندر اسکیل سند معماری و مراحل راه‌اندازی می‌سازد.

برای جزئیات، [پروفایل FastAPI](../profiles/python-fastapi-modular-vsa/profile.md) و [پروفایل Django](../profiles/python-django-modular-vsa/profile.md) را بخوانید.

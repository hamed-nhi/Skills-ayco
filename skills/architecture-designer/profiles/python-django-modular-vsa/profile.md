# Django و PostgreSQL

[قواعد مشترک Python](../python-modular-vsa.md) و [تنظیمات قابل‌خواندن اعتبارسنج](profile.yaml) را همراه این پروفایل استفاده کن.

- هر ماژول یک app پایتونی زیر `src/` با `AppConfig` و ثبت صریح در `INSTALLED_APPS` است. `config/urls.py` فقط مسیرهای هاست اصلی را ترکیب می‌کند. serializer، view و router یا URL pattern مربوط به Django REST Framework در مرز تحویل هر اسلایس قرار می‌گیرد.
- برای هاست لبه، URLConf مستقل `config/edge_urls.py` را در تنظیمات ورودی ASGI لبه به عنوان `ROOT_URLCONF` ثبت کن. مسیرهای پنل و Admin در URLConf لبه وارد نشوند. Django Admin فقط در صورت نیاز و با مالکیت و دسترسی مشخص در هاست اصلی استفاده شود.
- مدل‌های Django ORM و نگاشت PostgreSQL در app مالک‌اند. دامنه مستقل بماند و `transaction.atomic()` در لایهٔ کاربرد یا زیرساخت، تغییر وضعیت و Outbox را یکجا ثبت کند.
- schema هر app باید پیش از migration ساخت جدول ایجاد شود. در PostgreSQL نگاشت صریح `db_table` با نام schema-qualified مانند `'"orders"."orders"'` و migration ایجاد schema را ثبت کن. ارجاع خارجی را در مدل دامنه شناسه نگه دار. FK بین schema را در migration صریح PostgreSQL با `ON DELETE RESTRICT` و وابستگی به migration تولیدکننده ثبت کن. سیاست حذف Django به‌تنهایی جای constraint دیتابیس را نمی‌گیرد.
- `python manage.py makemigrations` پس از تکمیل مدل‌ها برای تولید revision و `python manage.py migrate` در کار مهاجرت مستقل اجرا می‌شوند. ترتیب از DAG migrationهای بین appها می‌آید. در تست یکپارچهٔ PostgreSQL، schemaها، FK و مهاجرت از دیتابیس خالی را بررسی کن.
- worker را جدا از ASGI اجرا کن. مسیرهای job و عملیات داخلی قرارداد را در URLConf ثبت نکن.

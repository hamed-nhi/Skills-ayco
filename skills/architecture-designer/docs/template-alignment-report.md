# گزارش هم‌ترازی با قالب شرکت (`vertical-slice-template`)

> این گزارش تفاوت‌های شناخته‌شده میان مخزن قالب رسمی شرکت (`vertical-slice-template`) و ایجنت معماری را ثبت می‌کند تا خروجی این Skill بدون دست‌کاری در تمام تیم‌های شرکت قابل استفاده باشد.

---

## ۱. جدول وضعیت هم‌ترازی (نسخهٔ ۳)

| # | موضوع | وضعیت در قالب رسمی شرکت | وضعیت در ایجنت معماری (نسخهٔ ۳) | نتیجه |
| :-: | :--- | :--- | :--- | :---: |
| 1 | **مسیر اسناد معماری** | `docs/architecture/` | `docs/architecture/` (در خروجی محلی Skill: `output/<project-slug>/docs/architecture/`) | ✅ هم‌تراز |
| 2 | **نام فایل کاتالوگ ماژول‌ها** | `docs/architecture/module-catalog.md` (خوانده‌شده توسط `ArchitectureRulesTests.cs` ← `LoadTopologicalLayers`) | `docs/architecture/module-catalog.md` (جایگزین `screaming-architecture.md` قبلی) | ✅ هم‌تراز شد (v3) |
| 3 | **نام فایل مالکیت موجودیت‌ها و دیتابیس** | `docs/architecture/entity-ownership.md` | `docs/architecture/entity-ownership.md` (ادغام `entity-coverage.md` و `database-isolation.md`) | ✅ هم‌تراز شد (v3) |
| 4 | **درخت پوشه‌ها و فایل‌های مشتق‌شده** | `src-tree.md` در قالب نیست | `src-tree.md`، `scaffold-commands.md`، `features/*.md` و `README.md` به‌صورت ۱۰۰٪ خودکار با `validate_model.py --render` تولید می‌شوند | ✅ بدون Drift (v3) |
| 5 | **تفکیک `edge` Slice از ماژول Edge** | `modarch-slice --EdgeTriggered true` (بدون `Delivery/`) | در `profile.yaml` و `validate_model.py` قفل شد: روی ماژول `isEdge: true` فقط `command`/`read` مجاز است؛ `edge` فقط روی ماژول دامنه با `exposesContracts: true` | ✅ اصلاح شد (v3) |
| 6 | **ترکیب درون‌پردازه‌ای هاست Edge و آداپتورهای خروجی** | `{Solution}.EdgeApi` + `Infrastructure/Clients/` | فیلدهای رسمی `inProcessModules` (روی هاست `edge`) و `outboundIntegrations` (روی ماژول) در YAML، Validator و `--render` اضافه شدند | ✅ هم‌تراز شد (v3) |
| 7 | **الگوی `State Machine` در قالب ریفکتور** | در نمونهٔ کد اولیهٔ قالب پیاده‌سازی نشده | Pure Domain Declarative Transition Table بدون کتابخانهٔ بیرونی و کاملاً درون ۶ زیرپوشهٔ مجاز `Domain/` (`ARCH_STR_002` و `ARCH_SLC_001`) | ✅ هم‌تراز در ایجنت (نیازمند نمونه در قالب C#) |
| 8 | **پوشهٔ `Domain/` داخل Slice** | فقط زیرپوشه‌های مورد نیاز Slice | در سطح ماژول هر ۶ زیرپوشه؛ در سطح Slice `Domain/ValueObjects/` | ✅ هم‌تراز |
| 9 | **نام پوشهٔ `BusinessActions/`** | `generalized-architecture.md`، `templates/slice` و `ArchitectureRulesTests.cs` از `BusinessActions/` استفاده می‌کنند | برای سازگاری ۱۰۰٪ با `dotnet new modarch-slice` و `Architecture.Tests` روی `BusinessActions/` می‌مانیم (در صورت تغییر قالب C# با یک خط در `profile.yaml` آپدیت می‌شود) | ✅ هم‌تراز |
| 10 | **مرزهای اعتماد و امنیت (`security`)** | به‌صورت پراکنده در مستندات پروژه | بخش رسمی `security` و گیت `G7-SEC` در YAML و `validate_model.py` اضافه شد | ✅ رسمی شد (v3) |
| 11 | **موجودی زیرساخت مجاز سازمان (`inventory`)** | فهرست رسمی تکمیل شد (`v0.3.0`) | ۱۰ قلم `approved` با وضعیت `approved-complete`؛ موارد خارج از لیست با `NeedsOperatorApproval` + `questionId` | ✅ تکمیل شد (`v0.3.0`) |

---

## ۲. چک‌لیست پیشنهادی برای تیم نگهداری قالب (`vertical-slice-template`)

- [ ] افزودن نمونهٔ Pure Domain State Machine به یک ماژول مرجع در قالب C# (مطابق `references/state-machine-guide.md`)
- [ ] به‌روزرسانی دوره‌ای `profiles/dotnet-modular-vsa/infrastructure-inventory.yaml` در صورت تغییر فناوری‌های مجاز سازمان (مطابق راهنمای `README.md`)
- [ ] (اختیاری) افزودن اجرای `validate_model.py docs/architecture/architecture.model.yaml --strict` به CI قالب
- [ ] (اختیاری) جایگزینی هر گونه سند پروژهٔ خاص در قالب عمومی با نسخهٔ عمومی‌شدهٔ `arch.generic.md`

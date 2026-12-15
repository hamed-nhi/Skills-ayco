# فرایند طراحی کلان معماری (Macro-Foundation Workflow)

> **فلسفه (اصل فونداسیون کلان یک‌باره):** معماری مانند پی و ستون‌های ساختمان است. به‌جای طراحی تکه‌تکه و پیچ‌به‌پیچ،
> کل اسکلت معماری محصول (ماژول‌های بیزینسی، مرزها، مالکیت داده، ماشین‌های وضعیت، امنیت، Sliceهای کلان و پیشنهاد زیرساخت)
> در **ابتدای پروژه و یک‌باره** بر پایهٔ `سند شناخت`، `Product Brief`، (در صورت وجود) `Shape Pitchها` و
> `لیست زیرساخت‌های مجاز` بسته می‌شود — **بدون نیاز به PRD و Backlog و بدون `plannedDependencies`**.

---

## پیش‌شرط
- حداقل: `سند شناخت پروژه` + `Product Brief` (یا پاسخ شفاف کاربر به پرسش‌نامهٔ زمینه و قابلیت‌ها).
- توصیه‌شده (اختیاری): `Shape Pitchها` (دقیق‌تر شدن Sliceها، Stateها، Rabbit Holes و No-Gos).
- موجودی زیرساخت: [profiles/infrastructure-inventory.yaml](../profiles/infrastructure-inventory.yaml).

---

## گام‌های اجرا (M1 تا M9)

### M1. Intake و تعیین چارچوب
- ورودی‌های رسیده و وضعیت `infrastructure-inventory.yaml` را گزارش کن (`interaction-protocol.md §1.1`).
- در یک دور کوتاه این موارد را تأیید بگیر:
  - شناسهٔ منطقی پروژه در `meta.solution` (`PascalCase` انگلیسی)، با مسیرهای Python به‌شکل `snake_case`
  - اسلاگ پروژه (`projectSlug`) برای مسیر خروجی `output/<project-slug>/docs/architecture/`
  - پروفایل سبک (پیش‌فرض `python-fastapi-modular-vsa` یا `python-django-modular-vsa` با انتخاب صریح)

### M2. زمینه، امنیت، مقیاس و NFRهای کلان
از `سند شناخت` و `Product Brief` استخراج کن و فقط کمبودها را با کارت توضیح شفاف بپرس. مقصد: [templates/context-map.md](../templates/context-map.md).
- [ ] بازیگران اصلی و کانال دسترسی‌شان (پنل وب، API شریک، سامانهٔ دستگاه)
- [ ] فهرست سامانه‌های بیرونی (ورودی و خروجی) + جهت + همگام/ناهمگام + آیا قرارداد منجمد است
- [ ] مرزهای اعتماد، احراز هویت انسانی/شریک و سیاست ممیزی امنیتی (`security`: گیت `G7-SEC`)
- [ ] محدودیت‌های استقرار (air-gapped؟ on-prem؟ تک‌سرور یا چندسرور؟)
- [ ] سیگنال‌های سبک مقیاس/داده‌محوری (گزارش‌گیری تحلیلی، حجم لاگ/رویداد) و وضعیت Legacy/مهاجرت داده

### M3. واژه‌نامهٔ زبان دامنه (Ubiquitous Language)
- اسم‌های کلیدی دامنه را از کل محصول جمع کن و در بخش ۶ `context-map.md` ثبت کن.
- مترادف‌ها و هم‌نام‌ها را کشف و شفاف کن (`Q-XXX`).
- نام انگلیسی `PascalCase` برای هر مفهوم کلیدی را به‌صورت دسته‌جمعی تأیید بگیر و قفل کن.

### M4. طراحی کلان ماژول‌های کسب‌وکار (`module-catalog.md`)، مرزهای صریح و Context Map
- با تکیه بر [boundary-heuristics.md](boundary-heuristics.md) همهٔ قابلیت‌های کلان محصول را یک‌باره به **ماژول‌های بیزینسی** تبدیل کن — **مراقب تلهٔ ماژول‌های تکنیکال باش**.
- برای هر ماژول، این مشخصات را تعریف کن:
  - `subdomain`: `core` | `supporting` | `generic`
  - `purpose`: مسئولیت یک‌جمله‌ای بدون «و» (SRP)
  - **`boundaries`:** `owns`، `excludes`، `invariants` و `allowedCallers`
  - `outboundIntegrations`: در صورت ارسال درخواست خروجی به سامانهٔ بیرونی (ایجاد `infrastructure/clients/` و `options/`)
  - `status`: **در Commit نهایی تمام ماژول‌های اصلی باید `Confirmed` باشند.** اگر جزئیات قرارداد بیرونی باز است، مرز کلان را با فرض صریح تأییدشدهٔ اپراتور (`A-XXX`) ببند و جزئیات را در `open-questions.md` (`Q-XXX`) پیگیری کن؛ ماژول را از فونداسیون حذف نکن و `plannedDependencies` نساز.
- نمودارهای `C4 L1` (System Context) و `C4 L2` (Containers / Hosts) را در `context-map.md` بکش.

### M5. مالکیت داده و ایزولاسیون Schemaها (`entity-ownership.md`)
- برای هر موجودیت کلان محصول، مالک یکتا (`dataOwning: true` + `schema: snake_case`) تعیین کن.
- **کنترل پایدار `Idempotency`** فقط درون تراکنش دیتابیس ماژول `dataOwning` مالک قرار می‌گیرد (هرگز در ماژول `Data-Less` مثل Edge).
- مسیر ثبت ردهای امنیتی لبه (`rejectionAudit` در `security.partnerTrust`) و تفکیک جدول ممیزی امنیتی خام (`Admin Only`) از نمای عملیاتی را مشخص کن.
- ماژول‌های بدون جدول یا باید در ماژول مالک به‌صورت Slice ادغام شوند، یا با `dataLessJustification` روشن (مثل ماژول `Edge`) توجیه شوند.
- ترتیب Migration (مطابق لایه)، `نگاشت ORM`، کلید `اتصال PostgreSQL و نگاشت schema` و FKهای بین‌schema (`onDelete: RESTRICT`) را یکجا در `entity-ownership.md` ثبت کن.

### M6. طراحی ماشین‌های وضعیت (`state-machines.md`)
- طبق [state-machine-guide.md](state-machine-guide.md) همهٔ موجودیت‌های جریان‌محور (≥ ۳ وضعیت و گذارهای قانون‌مند) را شناسایی کن.
- **از همان دور اول** چرخهٔ دامنه را از چرخهٔ تحویل پایدار پیام/Callback خروجی جدا کن و چک‌لیست ۴حالتهٔ گذارهای مرزی (شکست ورود، Callback دیررس با Guard، تفکیک Retry/NetworkBlocked، خروج از انتظار بیرونی) را اجرا کن.
- برای هر State Machine در `architecture.model.yaml` مشخص کن: `ownerModule`، `aggregate`، `initialState`، `terminalStates`، `states` و جدول کامل `transitions` (`from`, `to`, `trigger`, `slice`, `guards`, `emits`, `errorCode`).
- رفتار پیام تکراری، خارج از ترتیب، خطای موقت/Timeout و رد قطعی را در بخش ۳ `state-machines.md` ثبت کن.

### M7. طراحی Sliceهای کلان (VSA L2)، ترکیب هاست‌ها و لایه‌بندی توپولوژیک
- برای هر ماژول، Sliceهای کلان (`command`, `read`, `edge`) را مشخص کن:
  - روی ماژول `isEdge: true`: endpointهای ورودی شریک از نوع `command` (یا `read`) هستند.
  - روی ماژول دامنه: عملیاتی که فقط از طریق `contracts/` توسط ماژول Edge صدا زده می‌شود از نوع `edge` است.
  - عملیاتی که فقط توسط `worker` اجرا می‌شود `type: command` با پرچم **`workerOnly: true`** می‌گیرد تا به‌عنوان Endpoint عمومی HTTP روی `Api` باز نشود.
  - فراخوانی مستقیم یک Slice از درون Slice دیگر در همان ماژول **ممنوع** است.
- ماژول‌های دامنه‌ای که ماژول Edge به‌صورت `sync` صدا می‌زند در `inProcessModules` هاست `edge_api` فهرست کن.
- روابط Context Map را در `dependencies` (بدون `plannedDependencies`) ثبت کن و لایهٔ توپولوژیک هر ماژول را محاسبه کن.

### M8. پیشنهاد چیدمان زیرساخت و استقرار (`deployment-infrastructure.md`)
- طبق [infrastructure-selection-guide.md](infrastructure-selection-guide.md) و با خواندن `infrastructure-inventory.yaml`:
  - بر اساس اطلاعات موجود در ورودی‌ها (بدون تحمیل پرسش‌نامهٔ عددی سنگین)، چیدمان پایه را از میان اقلام `approved` پیشنهاد بده (تک‌سرور vs چندسرور، Postgres Bundled vs External، نیاز یا عدم نیاز به ClickHouse).
  - هر سرویس خارج از Inventory فعلی فقط با وضعیت `NeedsOperatorApproval` + `questionId: Q-XXX` ثبت می‌شود.

### M9. ADRهای هدفمند، Review، Commit و Verify
1. **ADRهای واقعی و پرهزینه:**
   - `ADR-0001`: سبک معماری و پروفایل + الگوی Pure Domain State Machine
   - `ADR-0002`: تفکیک هاست‌ها (`Api`, `edge_api`, `Worker`, `migration job`) و چیدمان زیرساختی پیشنهادی
   - یک ADR برای هر تصمیم مرزی/پایداری/امنیتی غیربدیهی (با گزینه‌های ردشده و پیامدها؛ بدون ADR کلیشه‌ای).
2. **Review کوتاه با اپراتور معماری:** ارائهٔ پیش‌نویس ۲دقیقه‌ای به زبان ساده (بدون اصطلاحات سنگین و بدون پاراگراف طولانی فلش‌دار) و گرفتن تأیید صریح.
3. **Commit:**
   - نوشتن `architecture.model.yaml`
   - اجرای `python scripts/validate_model.py <out>/docs/architecture/architecture.model.yaml --strict`
   - اجرای `python scripts/validate_model.py <out>/docs/architecture/architecture.model.yaml --strict --render <out>/docs/architecture` (تولید خودکار `src-tree.md`, `scaffold-commands.md`, `features/*.md`, `README.md`)
   - نوشتن ۶ سند تحلیلی هسته‌ای (`context-map.md`, `module-catalog.md`, `entity-ownership.md`, `state-machines.md`, `deployment-infrastructure.md`, `open-questions.md`) و `decisions/ADR-*.md`.
4. **Verify (توصیه‌شده — حداکثر ۲ دور):** اجرای ۳ داور کور در [verifiers/README.md](../verifiers/README.md) با چک ضد-رگرسیون پیش از دور ۲ و احترام به Trade-Offهای مستندشده در ADRها.

---

## معیار پایان طراحی کلان
- [ ] `validate_model.py --strict` با **صفر Error و صفر Warning** پاس شود (بدون `--allow-draft`)
- [ ] هیچ `plannedDependencies` یا ماژول `Candidate` / `Provisional` در خروجی نهایی وجود نداشته باشد
- [ ] تمام خروجی‌های خودکار (`src-tree.md`, `scaffold-commands.md`, `features/*.md`, `README.md`) با `--render` تولید شده باشند
- [ ] `security` (`G7-SEC`)، مرزهای `owns`/`excludes`/`invariants` و State Machineها کامل باشند
- [ ] پیشنهاد زیرساخت منطبق با `infrastructure-inventory.yaml` تنظیم و موارد خارج از لیست با `NeedsOperatorApproval` + `questionId` ثبت شده باشند
- [ ] تأیید صریح اپراتور معماری ثبت شده باشد

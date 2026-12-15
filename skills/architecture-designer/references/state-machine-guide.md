# راهنمای طراحی ماشین وضعیت (AI-Friendly Pure Domain State Machine)

> **چرا این راهنما الزامی است؟**
> پروژه‌های سازمان ماهیت جریان‌محور (Flow & State) دارند و در قالب اولیهٔ تیم ریفکتور الگوی صریح State Machine
> دیده نشده بود. نبود State Machine باعث پخش شدن `if/else`های شرطی در Orchestratorها و بروز باگ‌های وضعیت نامعتبر می‌شود.
> این الگو هم **به‌شدت AI-friendly** است و هم **صددرصد با قواعد `Architecture.Tests` و ۶ زیرپوشهٔ `Domain/` در قالب شرکت سازگار می‌ماند**.

---

## ۱. کدام موجودیت‌ها نیاز به State Machine دارند؟

| وضعیت موجودیت | آیا State Machine لازم است؟ | دلیل |
| :--- | :---: | :--- |
| موجودیت با **≥ ۳ وضعیت** و گذارهای قانون‌مند (مثل پرونده، سفارش، استعلام، تراکنش، تیکت) | **بله (الزامی)** | جلوگیری از گذار نامجاز، وضعیت بن‌بست و شرط‌های پراکنده |
| موجودیت با **۲ حالت ساده** بدون قانون گذار پیچیده (مثل `IsActive` فعال/غیرفعال) | خیر | پرهیز از Over-engineering؛ یک invariant ساده در Aggregate کافی است |
| جدول لاگ/ممیزی صرفاً افزایشی (`AuditLedger` / `Outbox` فنی) | خیر (مگر Outbox دارای چرخهٔ تجاری خاص باشد) | وضعیت فنی Outbox در `SharedKernel` مدیریت می‌شود |

---

## ۲. قواعد طراحی State Machine در سطح معماری (`architecture.model.yaml`)

هر موجودیت جریان‌محور یک ورودی در بخش `stateMachines:` داخل `architecture.model.yaml` می‌گیرد و سند `docs/architecture/state-machines.md` از روی آن تهیه می‌شود (بدون ساخت فایل تکراری `state-diagrams.md`):

1. **تک‌مالکی مطلق (`ownerModule`):** فقط **یک ماژول data-owning** مالک موجودیت و ماشین وضعیت آن است. هیچ ماژول دیگری حق تغییر مستقیم `State` را ندارد (فقط از طریق `Command` روی `Contracts/` ماژول مالک).
2. **نام‌گذاری شفاف (`PascalCase` انگلیسی):**
   - **وضعیت‌ها (`states`):** صفت یا حالت پایدار (`Draft`, `Submitted`, `UnderReview`, `Approved`, `Rejected`, `Cancelled`, `Expired`). هرگز فعل نباشد.
   - **محرک‌ها (`trigger`):** فعل دامنه‌ای (`Submit`, `Approve`, `Reject`, `Cancel`, `Expire`).
3. **وضعیت شروع و وضعیت‌های پایانی (`initialState`, `terminalStates`):**
   - دقیقاً یک `initialState` که جزو `states` باشد.
   - حداقل یک `terminalStates` (وضعیت‌هایی که هیچ گذار خروجی ندارند).
4. **ماتریس گذار کامل (`transitions`):** هر گذار شامل: `from`, `to`, `trigger`, `slice` (غیر-`read` در همان ماژول مالک), `guards`, `emits`, `errorCode`.
5. **سلامت گراف (تضمین خودکار توسط `validate_model.py`):**
   - همهٔ وضعیت‌ها از `initialState` قابل دسترس باشند.
   - هیچ وضعیت غیرپایانی بدون گذار خروجی (بن‌بست / Dead-end) نماند.
   - هیچ وضعیت پایانی گذار خروجی نداشته باشد.
   - جفت `(from, trigger)` بدون Guard مجزا تکراری نباشد.
6. **تفکیک اجباری چرخهٔ دامنه از چرخهٔ تحویل خروجی پایدار:**
   - وضعیت کسب‌وکاری یک موجودیت را هرگز با وضعیت ارسال شبکه‌ای پیام یا Callback به سامانه‌های بیرونی (Retry / Backoff / `NetworkBlocked` / `DeadLetter`) در یک State Machine مخلوط نکن.
   - هر صف تحویل/Callback پایدار با ≥ ۳ وضعیت باید از همان دور اول **یک State Machine مستقل** (همراه با مسیر `NetworkBlocked → Resume` و سیاست `DeadLetter` / بازپخش کنترل‌شده) داشته باشد.
7. **چک‌لیست ۴حالتهٔ گذارهای مرزی (پیش از Commit و دور اول داوری):**
   1. **شکست در ورود/اعتبارسنجی:** آیا وضعیت شروع مسیر شکست اعتبارسنجی یا شکست فراخوانی اولیه (`Initial → ValidationFailed / Failed`) دارد؟
   2. **پاسخ/Callback دیررس:** اگر پاسخ بیرونی پس از `Timeout` یا `Failed` برسد، آیا گذار بازیابی با **Guard صریح** (مثل تأیید وجود لینک/تلاش صادرشده) تعریف شده است؟
   3. **خطای موقت در برابر مسدودی شبکه:** آیا تلاش مجدد موقت (`RetryScheduled`) از مسدودی فایروال/Whitelist (`NetworkBlocked`) جدا شده تا Worker بی‌دلیل Retry نزند؟
   4. **خروج از انتظار بیرونی:** آیا هر وضعیت «در انتظار تأیید بیرونی» یک مسیر خروج صریح (Timeout / Exhausted) دارد تا موجودیت در آن قفل نشود؟
8. **پوشش مسیرهای خطا، تکرارپذیری و پیام‌های خارج از ترتیب:**
   - *پیام تکراری (Idempotency):* نباید گذار دوباره ایجاد کند (کنترل پایدار درون تراکنش دیتابیس ماژول مالک، نه در ماژول `Data-Less`).
   - *پیام خارج از ترتیب:* نباید وضعیت پایانی را به عقب برگرداند.
   - *Timeout / خطای موقت سامانهٔ بیرونی:* باید مسیر خروج مشخص (Retry/Pending) داشته باشد.
   - *لغو، برگشت برای اصلاح، یا انقضا:* در صورت وجود در دامنه، گذار و Slice مالک (مثلاً `workerOnly: true`) تعریف شود.

---

## ۳. نگاشت استاندارد به کد `.NET` (سازگار ۱۰۰٪ با قالب ریفکتور)

> هیچ زیرپوشهٔ جدیدی زیر `Domain/` ساخته نمی‌شود (`ARCH_STR_002`) و هیچ کتابخانهٔ بیرونی (مثل `Stateless`) وارد `Domain/` نمی‌شود (`ARCH_SLC_001`).

| نوع فایل | مسیر دقیق داخل `src/{ModuleName}/` | نقش |
| :--- | :--- | :--- |
| Enum وضعیت‌ها | `Domain/ValueObjects/{Aggregate}State.cs` | فهرست وضعیت‌های مجاز |
| Enum محرک‌ها | `Domain/ValueObjects/{Aggregate}Trigger.cs` | فهرست محرک‌های مجاز |
| خطای Typed گذار نامعتبر | `Domain/ValueObjects/{ModuleName}Error.cs` | خطای `InvalidStateTransition(current, trigger)` در `Result` |
| جدول گذار + متدهای دامنه‌ای | `Domain/Aggregates/{Aggregate}.cs` | `State { get; private set; }` + `FrozenDictionary<(State, Trigger), State>` + متد دامنه‌ای با خروجی `Result` |
| رویدادهای گذار | `Domain/Events/{Aggregate}{PastTense}Event.cs` | رویداد تولیدشده در هر گذار موفق |
| سیاست گذار چندموجودیتی *(اختیاری)* | `Domain/Services/{Aggregate}TransitionPolicy.cs` | فقط وقتی Guard به چند موجودیت/ValueObject وابسته باشد |

---

## ۴. ضدالگوهای ممنوع (Anti-Patterns)

- ❌ پخش کردن `if (entity.State == ...)` داخل `Delivery/` یا `Workflow/Orchestrator` به‌جای Aggregate
- ❌ **فراخوانی مستقیم یک Slice دیگر در همان ماژول برای انجام گذار وضعیت** (در VSA هر Slice مستقل است؛ متد دامنه‌ای Aggregate را صدا بزن)
- ❌ گذاشتن `public set` روی فیلد `State` موجودیت
- ❌ گذاشتن Enum وضعیت یک موجودیت در `SharedKernel`
- ❌ پرتاب `InvalidOperationException` به‌جای بازگرداندن `Result` با کد خطای typed
- ❌ رها کردن وضعیت `Pending` یا `Failed` بدون مسیر خروج (Dead-end) یا بدون تعیین وضعیت پایانی
- ❌ اتصال گذار State Machine به یک Slice نوع `read`

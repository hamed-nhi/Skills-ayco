# پروفایل سبک: dotnet-modular-vsa

> Screaming Architecture (سطح ۱) + Vertical Slice Architecture (سطح ۲) + Pure Domain State Machine روی `.NET 10 + PostgreSQL + EF Core`.
> مرجع کامل: `generalized-architecture.md` در مخزن قالب رسمی شرکت (`vertical-slice-template`).
> این فایل فقط آن بخش از قواعد را خلاصه می‌کند که روی **تصمیم‌های طراحی** اثر دارد؛ قواعد کدنویسی
> (defensive coding، جزئیات پیاده‌سازی) کار ایجنت پیاده‌سازی (`arch.generic.md`) است.
> - تنظیمات ماشین‌خوان همین پروفایل: [profile.yaml](profile.yaml)
> - موجودی زیرساخت‌های مجاز سازمان: [infrastructure-inventory.yaml](infrastructure-inventory.yaml)

---

## ۱. ساختار فیزیکی Solution

```text
{SolutionName}.slnx
├── src/
│   ├── {ModuleName}/                 ← یک پوشه به‌ازای هر ماژول Confirmed؛ بدون prefix
│   └── SharedKernel/                 ← فقط primitive فنی؛ ماژول کسب‌وکار نیست
├── host/
│   ├── {SolutionName}.Api/           ← هاست اصلی پنل/API
│   ├── {SolutionName}.EdgeApi/       ← اختیاری: نقطهٔ ورود ماژول Edge + ماژول‌های inProcessModules
│   ├── {SolutionName}.Worker/        ← Outbox dispatcher، زمان‌بندها
│   └── {SolutionName}.DbMigrator/    ← migration به ترتیب لایه
├── tests/
│   ├── Architecture.Tests/           ← اجرای خودکار قوانین ARCH-* (می‌خواند: docs/architecture/module-catalog.md)
│   └── {ModuleName}.Tests/
├── database/target-ddl/
└── docs/architecture/                ← خروجی ایجنت طراح معماری (۷ فایل هسته‌ای + ADRs + خروجی‌های خودکار --render)
```

## ۲. ساختار ماژول (برای `src-tree.md` تولیدشده با `--render`)

```text
src/{ModuleName}/
├── {ModuleName}.csproj
├── {ModuleName}Module.cs                 ← Add{ModuleName} / Map{ModuleName}
├── Contracts/                            ← فقط اگر مصرف‌کننده دارد (Consumer-driven)
│   ├── I{ModuleName}Api.cs
│   ├── {ModuleName}Api.cs                ← internal sealed
│   └── {Dto|Event|ContractErrors}.cs
├── Domain/                               ← دقیقاً همین ۶ زیرپوشه (الزام ARCH_STR_002)
│   ├── Entities/
│   ├── ValueObjects/                     ← شامل {Aggregate}State, {Aggregate}Trigger, {Module}Error
│   ├── Aggregates/                       ← شامل جدول گذار State Machine (FrozenDictionary)
│   ├── Events/                           ← رویدادهای گذار وضعیت و دامنه
│   ├── Services/                         ← اختیاری: TransitionPolicy چندموجودیتی
│   └── Repositories/
├── Infrastructure/                       ← فقط data-owning، ماژول Edge یا دارای outboundIntegrations
│   ├── Persistence/                      ← اگر dataOwning: true
│   │   ├── {ModuleName}DbContext.cs
│   │   ├── {ModuleName}DesignTimeDbContextFactory.cs
│   │   ├── Configurations/
│   │   └── Migrations/
│   ├── Clients/                          ← اگر isEdge: true یا outboundIntegrations غیرخالی است
│   └── Options/                          ← اگر isEdge: true یا outboundIntegrations غیرخالی است
└── {SliceName}/
    ├── Delivery/                         ← command و read (نه edge)
    ├── Workflow/                         ← command و edge
    ├── BusinessActions/                  ← command و edge
    └── Domain/ValueObjects/              ← command و edge
```

### تفاوت دقیق `command` روی ماژول Edge در برابر `edge` روی ماژول دامنه

| نوع Slice در مدل | محل مجاز | پوشه‌ها | پرچم scaffold | توضیح |
| :--- | :--- | :--- | :--- | :--- |
| `command` | ماژول دامنه (endpoint مستقیم پنل/API) **یا** ماژول `isEdge: true` (endpoint دریافت درخواست شریک بیرونی روی `EdgeApi`) | `Delivery`, `Workflow`, `BusinessActions`, `Domain/ValueObjects` | *(پیش‌فرض)* | هر عملیات تغییر وضعیت که `Delivery/` خودش را دارد |
| `read` | ماژول دامنه یا ماژول `isEdge: true` | `Delivery` | `--ReadOnly true` | عملیات صرفاً خواندنی بدون side effect |
| `edge` | **فقط ماژول دامنه** (`isEdge: false`) با `exposesContracts: true` | `Workflow`, `BusinessActions`, `Domain/ValueObjects` | `--EdgeTriggered true` | عملیات دامنه‌ای که فقط از طریق `Contracts/` توسط ماژول Edge فراخوانی می‌شود (بدون `Delivery/` مستقل) |

## ۳. الگوی Pure Domain State Machine (سازگار با `Architecture.Tests`)

- هر موجودیت جریان‌محور (≥ ۳ وضعیت و گذار قانون‌مند) یک `State Machine` صریح در `architecture.model.yaml` و `state-machines.md` دارد.
- هیچ زیرپوشهٔ جدیدی زیر `Domain/` اضافه **نمی‌شود** و هیچ کتابخانهٔ بیرونی وارد `Domain/` **نمی‌شود** (`ARCH_STR_002` و `ARCH_SLC_001`).
- State و Trigger به‌صورت `enum` در `Domain/ValueObjects/`، جدول گذار صریح (`FrozenDictionary<(State, Trigger), State>`) داخل `Domain/Aggregates/{Aggregate}.cs` با `State { get; private set; }`، و خطای گذار نامعتبر به‌صورت `Result` تایپ‌شده (نه `throw Exception`) برگردانده می‌شود.
- راهنمای کامل: [references/state-machine-guide.md](../../references/state-machine-guide.md).

## ۴. قواعد طراحی اثرگذار بر مدل

1. ماژول = Bounded Context بیزینسی با یک `{ModuleName}.csproj`؛ نام PascalCase انگلیسی، بدون نقطه/prefix؛ دارای `boundaries` صریح (`owns`, `excludes`, `invariants`).
2. هر ماژول data-owning: schema اختصاصی (snake_case نام ماژول)، `DbContext`، migration، کلید `ConnectionStrings:{ModuleName}`.
3. ارتباط بین ماژول‌ها فقط `command`، `query` (Read Contract)، `event`؛ از طریق `Contracts/` ماژول تولیدکننده (`producer`).
   - نوع تحویل (`delivery`): `sync` (برای `command`/`query`) یا `async-outbox` (الزامی برای `event`، از طریق Outbox در schema ماژول مبدأ).
   - الگوی Context Map (`pattern`): `OHS-PL`، `Customer-Supplier`، `ACL`، `Conformist`.
   - طبقه‌بندی زیردامنه (`subdomain`): `core`، `supporting`، `generic`.
4. وابستگی و FK فقط از لایهٔ بالاتر به پایین‌تر؛ گراف بدون چرخه؛ FK بین schema با `ON DELETE RESTRICT`.
5. `Contracts/` فقط برای ماژولی که مصرف‌کننده دارد (Consumer-driven).
6. **استقلال Sliceها در VSA:** فراخوانی مستقیم یک Slice از درون Slice دیگر در همان ماژول **ممنوع** است؛ رفتار یا تغییر وضعیت مشترک روی Aggregate / متدهای `Domain/` قرار می‌گیرد.
7. **اسلایس‌های فقط-پس‌زمینه (`workerOnly: true`):** عملیاتی که منحصراً توسط `{SolutionName}.Worker` اجرا می‌شوند (مثل ارسال Outbox/Callback یا بررسی Timeout) همچنان `type: command` هستند (سازگار با `dotnet new modarch-slice`) و با `workerOnly: true` مشخص می‌شوند؛ این اسلایس‌ها **نباید** به‌عنوان Endpoint عمومی HTTP روی `{SolutionName}.Api` باز شوند.
8. ماژول بی‌جدول بدون قابلیت مستقل ← Slice ماژول مالک. ماژول data-less عمدی فقط Read Contract/Event مصرف می‌کند و **هرگز مالک وضعیت یا کنترل پایدار `Idempotency` نیست**.
9. تفکیکی که دو ماژول را روی یک جدول نویسنده کند ممنوع است.
10. `SharedKernel`: فقط `Result`، `Error`، `Option`، `IClock`، `CorrelationId`، انتزاع Outbox. هیچ مفهوم دامنه، Enum وضعیت، جدول یا FK.
11. یکپارچگی با شرکای بیرونی:
    - **ورودی (Inbound):** یک ماژول `isEdge: true` روی `{SolutionName}.EdgeApi` با قرارداد بیرونی منجمد و adapter نازک. ماژول‌های دامنه‌ای که این ماژول به‌صورت `sync` صدا می‌زند در فیلد `inProcessModules` هاست `EdgeApi` فهرست می‌شوند. ماژول Edge کلید `IdempotencyKey` را صرفاً استخراج و پاس می‌دهد (بررسی پایدار آن در تراکنش دیتابیس ماژول دامنه است) و مسیر ثبت ردهای امنیتی لبه (`rejectionAudit`) را با رعایت لایهٔ توپولوژیک بدون چرخه مشخص می‌کند.
    - **خروجی (Outbound):** اگر یک ماژول دامنه به سامانهٔ بیرونی درخواست خروجی می‌زند، آن را در `outboundIntegrations` خود اعلام می‌کند و آداپتور/تنظیماتش در `Infrastructure/Clients/` و `Infrastructure/Options/` همان ماژول قرار می‌گیرد (و با `--tree` / `--render` تولید می‌شود).
12. **مرزهای امنیت و اعتماد (`security:`):** هر مدلی که هاست `api` یا ماژول `isEdge: true` دارد باید در بخش `security` مالک ورود انسانی (`humanAccess`)، مرز اعتماد شرکا (`partnerTrust` همراه با `rejectionAudit`) و تفکیک ممیزی امنیتی (`audit`) را مشخص کند.
13. Mediator سراسری ممنوع؛ هاست منطق دامنه ندارد؛ اگر هاست دو ماژول را برای یک کار صدا بزند، Slice جا مانده.
14. نام‌ها: Slice = فعل دامنه + مفعول؛ ممنوع: `Manager`, `Helper`, `Processor`, `Handler`, `Common`, `Utils`, `Service` بدون qualifier.
15. چیدمان زیرساختی پیشنهادی صرفاً از [infrastructure-inventory.yaml](infrastructure-inventory.yaml) انتخاب می‌شود؛ اقلام خارج از لیست تا تأیید رسمی فقط با `NeedsOperatorApproval` + `questionId` (`Q-XXX`) ثبت می‌شوند.

## ۵. هم‌ترازی نام فایل‌های خروجی با قالب شرکت

- `docs/architecture/module-catalog.md`: مرجع خواندنی لایه‌های توپولوژیک توسط `tests/Architecture.Tests/ArchitectureRulesTests.cs` (`LoadTopologicalLayers`).
- `docs/architecture/entity-ownership.md`: ماتریس یکپارچهٔ مالکیت موجودیت‌ها، schemaها، ترتیب migration و FKهای بین‌schema.
- `docs/architecture/src-tree.md`، `scaffold-commands.md`، `features/{Module}.md` و `README.md`: تولید ۱۰۰٪ خودکار با `validate_model.py --render`.

## ۶. دستورات scaffold (تولید از مدل با `--scaffold` / `--render`)

```sh
dotnet new modarch-sln -n {SolutionName} --IncludeEdge {true|false} --IncludeRelease true --IncludeDatabase true --PostgresVersion 18.3
dotnet new modarch-module -n {ModuleName} --ExposeContracts {bool} --HasPersistence {bool} --Layer {n}
dotnet new modarch-slice -n {SliceName} --ModuleName {ModuleName} -o src/{ModuleName} [--ReadOnly true | --EdgeTriggered true]
```

پس از scaffold هر ماژول (کار تیم پیاده‌سازی):
افزودن به `.slnx`، ثبت `Add/Map` در هاست(های) مربوط (شامل `inProcessModules` برای `EdgeApi`)، افزودن به `TopologicalOrder` در `DbMigrator`،
تنظیم `ConnectionStrings:{ModuleName}` در appsettings و فایل‌های env.

## ۷. افزودن پروفایل سبک دیگر در آینده

برای پشتیبانی از سبک/استک دیگر (مثلاً Java/Spring Modulith یا Node/NestJS):
1. پوشهٔ `profiles/{profile-id}/` را با `profile.md`، `profile.yaml` و `infrastructure-inventory.yaml` بساز.
2. در مدل محصول `meta.profile: {profile-id}` بگذار.
3. `validate_model.py` قواعد قابل تنظیم و `outputFiles` را از `profile.yaml` و موجودی زیرساخت را از `infrastructure-inventory.yaml` می‌خواند.
4. اصول مستقل از استک (فونداسیون کلان، مالکیت داده، مرز صریح، State Machine، جهت وابستگی، No-Guess، امنیت) در `SKILL.md` و `references/` ثابت می‌مانند.

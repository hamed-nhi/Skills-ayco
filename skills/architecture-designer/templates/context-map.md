# نقشهٔ زمینه، Context Map، امنیت، NFRها و واژه‌نامه

> این فایل یکپارچه نمای کلان محصول (`C4 L1/L2`)، `Context Map`، مرزهای اعتماد و امنیت (`security`)، نیازمندی‌های کیفی (`NFR`) و واژه‌نامهٔ زبان دامنه را نگه می‌دارد.
> گراف ساختاری ماژول‌ها، ماشین‌های وضعیت و زیرساخت در `docs/architecture/architecture.model.yaml` نگهداری می‌شود.
> فهرست کامل ماژول‌ها و نقشهٔ وابستگی در `docs/architecture/module-catalog.md` و مالکیت جداول در `docs/architecture/entity-ownership.md` است.

---

## ۱. نمای زمینه — C4 Level 1 (System Context)

این سامانه با چه بازیگران و سامانه‌های بیرونی در تعامل است:

```mermaid
flowchart LR
    ACT1["{نام بازیگر}<br/>(Actor)"] --> SYS["{SolutionName}<br/>(سامانهٔ اصلی)"]
    SYS --> EXT1["{سامانهٔ بیرونی}<br/>(External System)"]
```

### بازیگران و سامانه‌های بیرونی

| نام | نوع | کانال / جهت | پروتکل و قرارداد | قرارداد منجمد؟ | ماژول مسئول تبادل (ACL / Outbound) | منبع |
| :--- | :---: | :--- | :--- | :---: | :--- | :--- |
| `{کاربر پنل}` | بازیگر | Web Portal (inbound) | HTTPS / JSON | — | `{Api Host}` | `{Brief#2}` |
| `{سامانهٔ شریک}` | سیستم بیرونی | bidirectional | HTTPS / JSON (Versioned) | بله | `{PartnerGateway}` | `{Discovery#3}` |

---

## ۲. نمای ظرف‌ها — C4 Level 2 (Containers / Hosts)

> جزئیات چیدمان زیرساختی پیشنهادی در `docs/architecture/deployment-infrastructure.md` است.

```mermaid
flowchart TB
    subgraph Hosts["هاست‌ها (Composition Roots)"]
        API["{SolutionName}.Api<br/>(Primary API)"]
        EDGE["{SolutionName}.EdgeApi<br/>(External Edge)"]
        WRK["{SolutionName}.Worker<br/>(Outbox & Jobs)"]
        MIG["{SolutionName}.DbMigrator<br/>(Topological Migrator)"]
    end
    DB[("PostgreSQL<br/>(Schema-per-Module)")]
    API --> DB
    EDGE --> DB
    WRK --> DB
    MIG --> DB
```

| هاست | نوع | نقش | ماژول‌های ورودی (`modules`) | ماژول‌های درون‌پردازه‌ای (`inProcessModules`) |
| :--- | :--- | :--- | :--- | :--- |
| `{SolutionName}.Api` | `api` | `{هاست اصلی پنل کاربران}` | `{Catalog, Orders}` | `—` |
| `{SolutionName}.EdgeApi` | `edge` | `{هاست لبه برای شرکای بیرونی}` | `{PartnerGateway}` | `{Catalog, Orders}` |
| `{SolutionName}.Worker` | `worker` | `{توزیع Outbox و کارهای پس‌زمینه}` | `{Orders}` | `—` |
| `{SolutionName}.DbMigrator` | `migrator` | `{اجرای ترتیبی migrationها}` | `{Catalog, Orders}` | `—` |

---

## ۳. Bounded Contexts و Context Map

### طبقه‌بندی زیردامنه‌ها (Subdomains)

| ماژول (Bounded Context) | زیردامنه (`core` / `supporting` / `generic`) | دلیل | سطح طراحی |
| :--- | :---: | :--- | :--- |
| `{Orders}` | `core` | `{قلب کسب‌وکار و مزیت اصلی}` | عمیق (State Machine و invariantهای کامل) |
| `{Catalog}` | `supporting` | `{پشتیبان هسته؛ اختصاصی اما ساده}` | ساده و شفاف |
| `{PartnerGateway}` | `generic` | `{تبدیل قرارداد بیرونی / تکراری}` | حداقل پیچیدگی؛ تکیه بر الگوهای آماده |

### الگوهای ارتباط بین ماژول‌ها (Context Map)

> - وابستگی کد (`ProjectReference`) **همیشه** از لایهٔ بالاتر (`consumer`) به لایهٔ پایین‌تر (`producer`) است.
> - برای `command`/`query` جهت اجرا = `consumer` → `producer`.
> - برای `event` جهت جریان رخداد = `producer` (منتشرکننده) → `consumer` (مصرف‌کننده)، با `delivery: async-outbox`.

| Consumer (لایهٔ بالا) | Producer / Upstream (لایهٔ پایین) | نوع | Delivery | الگوی DDD | مسئول ترجمه (Translation / ACL) | شکست / Dead-letter |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| `{Orders}` | `{Catalog}` | `query` | `sync` | `OHS-PL` | `Orders DTO را مصرف و فقط Guid/مقادیر لازم را نگه می‌دارد` | خطای typed به caller |
| `{PartnerGateway}` | `{Catalog}` | `query` | `sync` | `ACL` | `PartnerGateway قرارداد منجمد شریک را به ICatalogApi ترجمه می‌کند` | خطا در قالب منجمد شریک |

---

## ۴. مرزهای اعتماد، امنیت و ممیزی (`security` — گیت `G7-SEC`)

| محور امنیتی | مالک (ماژول / هاست) | سیاست کلان | منبع |
| :--- | :--- | :--- | :--- |
| **ورود و دسترسی انسانی (`humanAccess`)** | `{SolutionName}.Api` | `{احراز هویت سازمانی + RBAC؛ رد درخواست بدون نقش معتبر}` | `{Discovery#5}` |
| **مرز اعتماد شرکای بیرونی (`partnerTrust`)** | `{PartnerGateway / EdgeApi}` | `{اعتبارسنجی گواهی/امضا و تازگی پیام پیش از ورود به دامنه؛ رد و ثبت علت}` | `{Discovery#3.2}` |
| **ممیزی امنیتی (`audit`)** | `{SolutionName}.Api}` | `{تفکیک رویداد امنیتی خام از نمای عملیاتی؛ دسترسی محدود به مدیر مجاز}` | `{Discovery#5}` |

---

## ۵. نیازمندی‌های کیفی (NFR)، محدودیت‌ها و داده‌های حساس

| موضوع / ویژگی کیفی | شرح و هدف کلان | اثر روی معماری | منبع |
| :--- | :--- | :--- | :--- |
| **محدودیت استقرار** | `{مثلاً: محیط air-gapped، .NET 10، PostgreSQL}` | `{انتشار آفلاین و migration با DbMigrator}` | `{Discovery#5}` |
| **کارایی (Performance)** | `{هدف تقریبی زمان پاسخ یا توان عملیاتی}` | `{Read Contract بدون قفل نوشتن؛ در صورت نیاز ClickHouse/پیشنهاد Replica}` | `{Brief#5}` |
| **قابلیت اطمینان (Reliability)** | `{عدم از دست رفتن رخدادها در قطعی شبکه}` | `{Outbox تراکنشی در schema ماژول مبدأ}` | `{ADR-0001}` |
| **دادهٔ حساس و امنیت** | `{داده‌های شخصی/مالی/اعتبارنامه}` | `{عدم افشا در لاگ و خطای عمومی؛ مالک: ...}` | `{Discovery#6}` |

---

## ۶. واژه‌نامهٔ زبان دامنه (Ubiquitous Language)

> نام انگلیسی تثبیت‌شده در این جدول برای نام ماژول، موجودیت، Slice، State و جدول در کل پروژه قفل است.

| اصطلاح فارسی | نام انگلیسی (PascalCase) | ماژول مالک | تعریف کوتاه | منبع |
| :--- | :--- | :--- | :--- | :--- |
| `{قلم کاتالوگ}` | `CatalogItem` | `Catalog` | `{محصول یا خدمت قابل عرضه در کاتالوگ}` | `{Brief#1}` |
| `{سفارش}` | `Order` | `Orders` | `{درخواست ثبت‌شده برای یک قلم}` | `{Brief#3}` |

### هم‌نام‌ها (در صورت وجود)

| واژهٔ فارسی | معنا در Context اول (`EnglishName`) | معنا در Context دوم (`EnglishName`) |
| :--- | :--- | :--- |
| `{مثلاً: درخواست}` | `{...}` | `{...}` |

# کاتالوگ ماژول‌ها و نقشهٔ وابستگی (Module Catalog & Screaming Architecture)

> **منبع حقیقت:** `docs/architecture/architecture.model.yaml`
> این سند مرجع رسمی نام ماژول‌های بیزینسی، مرزهای صریح (`owns`/`excludes`/`invariants`)، زیردامنه، لایه‌بندی توپولوژیک، خلاصهٔ Sliceها و نقشهٔ وابستگی است.
> **هم‌ترازی با تست قالب شرکت:** `tests/Architecture.Tests/ArchitectureRulesTests.cs` (`LoadTopologicalLayers`) جدول لایه‌ها را مستقیماً از همین فایل (`module-catalog.md`) می‌خواند.

---

## ۱. لایه‌بندی توپولوژیک و فهرست ماژول‌ها

| لایه | ماژول | عنوان فارسی | وضعیت | زیردامنه (`Subdomain`) | دارای داده (`schema`) | `Contracts/` | هاست‌ها | مسئولیت یک‌جمله‌ای (SRP) |
| ---: | :--- | :--- | :--- | :---: | :--- | :---: | :--- | :--- |
| 1 | `Catalog` | کاتالوگ اقلام | `Confirmed` | `supporting` | بله (`catalog`) | بله (`ICatalogApi`) | `Api`, `EdgeApi (in-process)` | تعریف، نگهداری و ارائهٔ اقلام کاتالوگ |
| 2 | `Orders` | سفارش‌ها | `Confirmed` | `core` | بله (`orders`) | بله (`IOrdersApi`) | `Api`, `Worker`, `EdgeApi (in-process)` | ثبت و مدیریت چرخهٔ عمر سفارش کاربران و شرکا |
| 3 | `PartnerGateway` | درگاه شرکا | `Confirmed` | `generic` | خیر (Data-less) | خیر | `EdgeApi` | تبدیل قرارداد نسخه‌دار شرکای بیرونی به قرارداد داخلی سامانه |

> **قاعدهٔ فونداسیون کلان:** تمام ماژول‌های اصلی محصول باید در طراحی اولیه به وضعیت `Confirmed` برسند (طراحی Incremental ممنوع است).

---

## ۲. مرزهای صریح ماژول‌ها (Explicit Architectural Boundaries)

| ماژول | مالک چیست (`Owns`) | صراحتاً بیرون مرز است (`Excludes`) | قواعد یکپارچگی (`Invariants`) | فراخوانندگان مجاز (`Allowed Callers`) |
| :--- | :--- | :--- | :--- | :--- |
| `Catalog` | `{ثبت و نگهداری اقلام کاتالوگ}` | `{ثبت سفارش یا قرارداد بیرونی شریک}` | `{کد قلم یکتا است}` | `{Api, Orders, PartnerGateway}` |
| `Orders` | `{چرخهٔ عمر و State Machine سفارش}` | `{ویرایش اقلام کاتالوگ؛ قرارداد بیرونی شریک}` | `{گذار فقط طبق OrderLifecycle}` | `{Api, Worker, PartnerGateway}` |
| `PartnerGateway` | `{ترجمهٔ قرارداد نسخه‌دار شرکا (ACL) و احراز اعتماد شریک}` | `{نگهداری داده یا منطق کسب‌وکار}` | `{عدم نشت قرارداد بیرونی و اعتبارنامه}` | `{EdgeApi}` |

---

## ۳. خلاصهٔ Sliceهای هر ماژول

> جدول کامل، پوشه‌ها، بازیگران و ردیابی هر Slice به‌صورت **خودکار** با `--render` در `features/{Module}.md` تولید می‌شود.

- **`Catalog`** ([features/Catalog.md](features/Catalog.md)): `RegisterCatalogItem` (`command`), `GetCatalogItem` (`read`)
- **`Orders`** ([features/Orders.md](features/Orders.md)): `SubmitOrder` (`command`), `SubmitPartnerOrder` (`edge`), `StartOrderProcessing` (`command`), `ShipOrder` (`command`), `CancelOrder` (`command`)
- **`PartnerGateway`** ([features/PartnerGateway.md](features/PartnerGateway.md)): `ReceivePartnerCatalogLookup` (`command`), `ReceivePartnerOrderSubmission` (`command`)

---

## ۴. نقشهٔ وابستگی بین‌ماژولی (Acyclic Dependency Map)

> جهت وابستگی کد (`ProjectReference`) **همیشه** از `Consumer` (لایهٔ بالا) به `Producer` (لایهٔ پایین) است.
> برای `event` جهت انتشار رخداد در زمان اجرا برعکس است (`Producer` → `Consumer` با `async-outbox`).

```mermaid
flowchart BT
    Catalog["Catalog (L1 · supporting)"]
    Orders["Orders (L2 · core)"]
    PartnerGateway["PartnerGateway (L3 · generic)"]
    Orders -->|query [sync, OHS-PL]: ICatalogApi.GetItemByIdAsync| Catalog
    PartnerGateway -->|query [sync, ACL]: ICatalogApi.GetItemByIdAsync| Catalog
    PartnerGateway -->|command [sync, ACL]: IOrdersApi.SubmitPartnerOrder| Orders
    Orders -.->|FK RESTRICT: orders.catalog_item_id| Catalog
```

| Consumer (لایه) | Producer (لایه) | نوع | Delivery | الگوی Context Map | عضو `Contracts/` | دلیل | منبع |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- | :--- |
| `Orders` (2) | `Catalog` (1) | `query` | `sync` | `OHS-PL` | `ICatalogApi.GetItemByIdAsync` | `{دلیل}` | `{Brief#3}` |
| `PartnerGateway` (3) | `Catalog` (1) | `query` | `sync` | `ACL` | `ICatalogApi.GetItemByIdAsync` | `{دلیل}` | `{Discovery#3.2}` |
| `PartnerGateway` (3) | `Orders` (2) | `command` | `sync` | `ACL` | `IOrdersApi.SubmitPartnerOrder` | `{دلیل}` | `{Discovery#3.2}` |

---

## ۵. ماژول‌های دارای `Contracts/` (Consumer-Driven)

فقط ماژول‌هایی که در جدول بخش ۴ به‌عنوان `Producer` مصرف‌کننده دارند مجاز به داشتن پوشهٔ `Contracts/` هستند:

- `Catalog` ← `ICatalogApi` (مصرف‌کنندگان: `Orders`, `PartnerGateway`)
- `Orders` ← `IOrdersApi` (مصرف‌کنندگان: `PartnerGateway`)

سایر ماژول‌ها **نباید** پوشهٔ `Contracts/` داشته باشند (حتی خالی).

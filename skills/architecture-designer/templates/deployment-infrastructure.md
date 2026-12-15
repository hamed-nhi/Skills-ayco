# پیشنهاد چیدمان زیرساخت و استقرار (Deployment & Feasible Infrastructure Proposal)

> **منبع حقیقت مدل:** `docs/architecture/architecture.model.yaml` (بخش `infrastructure` و `hosts`)
> **موجودی مرجع سازمان:** `profiles/dotnet-modular-vsa/infrastructure-inventory.yaml`
> **نقش این سند:** ارائهٔ پیشنهاد مستدل چیدمان زیرساختی متناسب با مقیاس و ماهیت داده‌محوری پروژه، **صرفاً از میان ابزارهای مجاز سازمان**، برای بررسی و تأیید نهایی **اپراتور معماری** و **تیم دواپس**.

---

## ۱. وضعیت موجودی زیرساخت سازمان (Inventory Status)

- **وضعیت لیست مرجع:** `approved-complete` *(نسخهٔ `0.3.0` — ۱۰ قلم `approved`)*
- **اقلام تأییدشدهٔ فعلی:** `dotnet-10`، `postgresql`، `sql-server`، `clickhouse`، `power-bi`، `redis`، `rabbitmq`، `silo`، `keycloak`، `nextjs-typescript`.
- **قاعده:** هر سرویس خارج از این فهرست فقط با وضعیت `NeedsOperatorApproval` و `questionId` (`Q-XXX`) پیشنهاد می‌شود تا توسط اپراتور معماری و تیم دواپس تعیین تکلیف گردد.

---

## ۲. جمع‌بندی مقیاس، استقرار و توپولوژی

| محور | وضعیت / برآورد | منبع / فرض | اثر روی تصمیم |
| :--- | :--- | :--- | :--- |
| **حجم داده / رویداد و نیاز تحلیلی** | `{خلاصهٔ سبک از اسناد ورودی — مثلاً تراکنش عملیاتی متوسط بدون نیاز OLAP}` | `{Discovery#4}` | `{تک‌نود Postgres کافی است / نیاز به ClickHouse هست}` |
| **محدودیت شبکه و انتشار** | `{مثلاً On-Premise / Air-Gapped}` | `{Discovery#5}` | `{بستهٔ نصب آفلاین و تفکیک EdgeApi}` |
| **توپولوژی پیشنهادی سرور** | `{single-server | multi-server}` | `{ADR-0002 / Q-XXX}` | `{اجرا روی یک سرور یا تفکیک DMZ/DB}` |
| **نحوهٔ میزبانی PostgreSQL** | `{bundled | external}` | `{ADR-0002 / Q-XXX}` | `{همراه Compose یا مدیریت‌شده توسط دواپس}` |

---

## ۳. چیدمان زیرساختی پیشنهادی

| سرویس (`inventoryId`) | نقش در این پروژه | وضعیت | دلیل انتخاب | سؤال باز (`questionId`) |
| :--- | :--- | :---: | :--- | :---: |
| `dotnet-10` | پلتفرم اجرایی همهٔ هاست‌ها | `Approved` | استاندارد پایهٔ پروفایل شرکت | `—` |
| `postgresql` | پایگاه دادهٔ اصلی ماژول‌ها (Schema-per-Module) | `Approved` | استاندارد پایهٔ پروفایل شرکت | `—` |
| `{clickhouse}` | `{اختیاری: تحلیل لاگ/رویداد حجیم}` | `{Proposed / ردشده}` | `{دلیل}` | `{Q-XXX یا —}` |
| `{سرویس خارج از لیست}` | `{مثلاً Read Replica / OpenSearch / Reverse Proxy mTLS}` | `NeedsOperatorApproval` | `{خارج از Inventory فعلی سازمان}` | `{Q-XXX}` |

---

## ۴. نمای استقرار (Deployment Topology)

```mermaid
flowchart TB
    subgraph AppNode["سرور اپلیکیشن (.NET 10)"]
        API["{SolutionName}.Api"]
        EDGE["{SolutionName}.EdgeApi"]
        WRK["{SolutionName}.Worker"]
        MIG["{SolutionName}.DbMigrator (One-Shot)"]
    end
    subgraph DataNode["لایهٔ داده (External / Bundled)"]
        PG[("PostgreSQL<br/>(Schema-per-Module)")]
    end
    API --> PG
    EDGE --> PG
    WRK --> PG
    MIG --> PG
```

---

## ۵. موارد نیازمند تأیید اپراتور معماری و تیم دواپس

- [ ] تأیید نهایی توپولوژی (`single-server` در برابر `multi-server`) و حالت `PostgreSQL` (`bundled` در برابر `external`)
- [ ] تعیین تکلیف اقلام `NeedsOperatorApproval` (در صورت وجود) در `open-questions.md`
- [ ] تأیید نهایی چیدمان توسط اپراتور معماری در MR

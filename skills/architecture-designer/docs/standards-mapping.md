# نگاشت استانداردهای جهانی به خروجی‌های ایجنت

> هدف: ایجنت «به سبک استاندارد» کار کند، بدون اینکه کاربر یا اپراتور معماری را با بوروکراسی استانداردها خسته کند.
> هر استاندارد فقط تا جایی به کار رفته که ارزش واقعی در طراحی فونداسیون کلان و اتصال به قالب رسمی شرکت دارد.

| استاندارد / الگو | چه چیزی از آن گرفته شده | کجا در خروجی |
| :--- | :--- | :--- |
| **ISO/IEC/IEEE 42010:2022** (Architecture Description) | ذی‌نفعان، دغدغه‌ها (Concerns)، دیدگاه‌ها (Views)، منطق تصمیم (Rationale) و ردیابی هر تصمیم به منبع | `context-map.md`، `decisions/ADR-*.md`، فیلد `sources` در `architecture.model.yaml` |
| **C4 Model** | سطح ۱ Context، سطح ۲ Container (Hosts + Infrastructure)، سطح ۳ Component (Modules)، سطح ۴ Code layout (Slices) | `context-map.md` (L1+L2)، `deployment-infrastructure.md` (Deployment)، `module-catalog.md` (L3)، `src-tree.md` (L4، خودکار) |
| **arc42** | اهداف و محدودیت‌ها، Context، Building Blocks، Crosscutting (پروفایل)، Decisions، Quality (NFR)، Deployment و Glossary | `context-map.md`، `module-catalog.md`، `deployment-infrastructure.md`، `decisions/`، `profiles/` |
| **ADR (Nygard / MADR)** | Context، Decision Drivers، Considered Options (گزینه‌های ردشده)، Decision، Consequences، Status | `templates/adr.md` → `decisions/ADR-XXXX-*.md` |
| **DDD Strategic Design** | Bounded Context، Ubiquitous Language، Aggregate، Subdomain (`core`/`supporting`/`generic`)، Context Map (`OHS-PL`/`Customer-Supplier`/`ACL`/`Conformist`)، مرزهای صریح (`owns`/`excludes`/`invariants`) | `references/boundary-heuristics.md`، `context-map.md`، `module-catalog.md`، `features/{Module}.md` (خودکار) |
| **Finite State Machine (Pure Domain)** | جدول گذار صریح (Declarative Transition Table)، بررسی دسترس‌پذیری/بن‌بست گراف، Guardها، رویدادهای خروجی، خطای typed و رفتار خطا/تکرارپذیری | `references/state-machine-guide.md`، `state-machines.md`، `validate_model.py` (`G4-SM`) |
| **EventStorming (سبک)** | رویداد گذشته ← دستور (`command`/`edge` Slice) ← Aggregate / State Machine ← Bounded Context | `references/input-analysis.md` |
| **Security & Trust Boundaries** | تفکیک دسترسی انسانی (`humanAccess`)، مرز اعتماد شرکا (`partnerTrust`) و ممیزی امنیتی (`audit`) | `context-map.md` (بخش ۴)، `architecture.model.yaml` (`security`)، `validate_model.py` (`G7-SEC`) |
| **ISO/IEC 25010:2023** | ویژگی‌های کیفی کلیدی (Performance، Reliability، Security، Maintainability) به‌صورت فشرده | `context-map.md` (بخش ۵) و `deployment-infrastructure.md` |
| **Fitness Functions** (Evolutionary Architectures) | قواعد معماری قابل اجرا به‌صورت خودکار پیش از کد و پس از کد + تولید بدون Drift | `scripts/validate_model.py` (`--strict --render`) + `tests/tests/architecture/` در قالب شرکت |
| **Feasible Infrastructure Governance** | محدود کردن پیشنهاد استقرار به موجودی تأییدشدهٔ سازمان با تأیید اپراتور معماری/دواپس | `profiles/*/infrastructure-inventory.yaml`، `deployment-infrastructure.md`، `validate_model.py` (`G7-INFRA`) |
| **Shape Up (ورودی اختیاری)** | استفاده از Appetite، Solution، Rabbit Holes و No-Gos برای دقیق‌تر کردن فونداسیون کلان | `references/input-analysis.md` §3 |

## آنچه آگاهانه **نگرفته‌ایم**
- طراحی تکه‌تکه (`Incremental`)، `plannedDependencies` و مطالبهٔ `PRD`/`Backlog` در فاز معماری.
- نمودارهای سنگین UML یا ۴+۱ و کارگاه کامل ATAM.
- فایل‌های تکراری یا دست‌نویس برای نمای مشتق‌شده (مثل `state-diagrams.md` یا `module-dependencies.md`).
- کتابخانه‌های بیرونی State Machine در لایهٔ `domain/` (به نفع Pure Domain Transition Table سازگار با `ARCH_SLC_001`).

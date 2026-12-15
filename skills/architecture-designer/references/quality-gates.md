# دروازه‌های کیفیت و خودارزیابی (Quality Gates — v3)

> `scripts/validate_model.py` بندهای علامت‌دار (⚙️) را خودکار چک می‌کند.
> بندهای بدون علامت را ایجنت و داوران بی‌طرف در `verifiers/` بررسی می‌کنند.

## G1. ردیابی و عدم حدس
- [ ] هر ماژول، موجودیت، Slice و رابطه `sources`/`traces` دارد ⚙️ (هشدار)
- [ ] هیچ واقعیتی بدون منبع ورودی (`Discovery`/`Brief`/`PITCH`), پاسخ سؤال (`Q-XXX`) یا فرض ثبت‌شده (`A-XXX`) نیست
- [ ] همهٔ فرض‌ها در `open-questions.md` شناسه، ریسک و وضعیت دارند
- [ ] هیچ ماژول `Confirmed` دارای `blockingQuestions` باز نیست ⚙️

## G2. فونداسیون کلان و ماژول‌های بیزینسی (بدون Incremental)
- [ ] کلید `plannedDependencies` وجود ندارد و هیچ ماژولی وضعیت `Candidate` ندارد ⚙️
- [ ] در Commit نهایی (بدون `--allow-draft`) تمام ماژول‌ها و Sliceها وضعیت `Confirmed` دارند ⚙️
- [ ] نام PascalCase، بدون نقطه، بدون نام‌های ممنوع (`Common`, `Utils`, `Helpers`, `Shared`, `Core`, `Services`, `Management`, …) ⚙️
- [ ] هیچ ماژول تکنیکال پنهان (تله‌های `boundary-heuristics.md §2`) ساخته نشده است
- [ ] نام در واژه‌نامهٔ `context-map.md` ثبت شده است
- [ ] هدف یک‌جمله‌ای بدون «و» (SRP)
- [ ] **مرزهای صریح (`boundaries`)** شامل `owns` و `excludes` (و `invariants`) ثبت شده است ⚙️
- [ ] `subdomain` یکی از `core` / `supporting` / `generic` است ⚙️
- [ ] `SharedKernel` در فهرست ماژول‌های کسب‌وکار نیست ⚙️
- [ ] ماژول data-owning ← `schema` = snake_case نام ماژول ⚙️
- [ ] ماژول data-less ← بدون schema/entity + `dataLessJustification` ⚙️
- [ ] فیلد `outboundIntegrations` (در صورت وجود) لیست معتبر است ⚙️

## G3. مالکیت داده
- [ ] هر موجودیت و هر جدول دقیقاً یک مالک ⚙️
- [ ] هیچ Reference Data یا مفهوم دامنه‌ای (از جمله Enumهای State Machine) در `SharedKernel` نیست
- [ ] هیچ دو ماژولی روی یک جدول نویسنده نیستند

## G4. Sliceها (Vertical Slice L2)
- [ ] نام use-case-oriented؛ بدون فعل کلی (`Create`, `Update`, `Delete`, `Manage`, `Handle`, `Process`, `Do`, `Login`) ⚙️ (هشدار)
- [ ] نام یکتا درون ماژول و نوع معتبر (`command`/`read`/`edge`) ⚙️
- [ ] ماژول `isEdge: true` هیچ Slice نوع `edge` ندارد (فقط `command`/`read`) ⚙️
- [ ] Slice نوع `edge` در ماژول دامنه ← `exposesContracts: true` و عضو متناظر در `contracts` ⚙️
- [ ] Slice دارای `workerOnly: true` از نوع `command` است و ماژولش در یک هاست `worker` لیست شده است (بدون Endpoint عمومی HTTP روی `Api`) ⚙️
- [ ] هیچ Sliceای مستقیماً Slice دیگری از همان ماژول را صدا نمی‌زند
- [ ] هیچ Slice برای No-Goهای Brief/Pitch ساخته نشده است

## G4-SM. ماشین‌های وضعیت (State Machines)
- [ ] هر موجودیت جریان‌محور (≥ ۳ وضعیت با گذار قانون‌مند) یک ورودی در `stateMachines` دارد
- [ ] چرخهٔ دامنه از چرخهٔ تحویل پایدار پیام/Callback خروجی جدا است (با مسیر `NetworkBlocked → Resume` و سیاست `DeadLetter`/بازپخش)
- [ ] چک‌لیست ۴حالتهٔ گذارهای مرزی بررسی شده است (شکست ورود، Callback دیررس با Guard، تفکیک Retry/NetworkBlocked، خروج از انتظار بیرونی)
- [ ] `ownerModule` موجود و `dataOwning: true` است و `aggregate` متعلق به همان ماژول است ⚙️
- [ ] `initialState` معتبر، `terminalStates` بدون گذار خروجی، نبود بن‌بست و دسترس‌پذیری همهٔ وضعیت‌ها ⚙️
- [ ] هر گذار به یک Slice غیر-`read` در همان ماژول مالک متصل است و `(from, trigger)` بدون Guard مجزا تکراری نیست ⚙️
- [ ] رفتار خطا، Idempotency (در ماژول مالک، نه `Data-Less`) و پیام خارج از ترتیب در `state-machines.md` ثبت شده است

## G5. روابط Context Map، وابستگی‌ها و لایه‌ها
- [ ] `consumer` و `producer` معتبر و متمایز، لایهٔ `consumer` > لایهٔ `producer`، گراف بدون چرخه ⚙️
- [ ] `producer` مقدار `exposesContracts: true` دارد و هر `exposesContracts: true` حداقل یک مصرف‌کننده دارد ⚙️
- [ ] `delivery` معتبر (`sync`/`async-outbox`) و برای `event` حتماً `async-outbox`؛ `pattern` معتبر ⚙️

## G6. پایگاه داده (`entity-ownership.md`)
- [ ] FK بین schema: مبدأ لایهٔ بالاتر، `onDelete: RESTRICT` ⚙️
- [ ] ترتیب migration = ترتیب لایه‌ها و کلید `اتصال PostgreSQL و نگاشت schema` مستند شده است

## G7. هاست‌ها، امنیت (`G7-SEC`) و زیرساخت مجاز (`G7-INFRA`)
- [ ] هر ماژول `Confirmed` حداقل در یک هاست میزبانی می‌شود ⚙️
- [ ] ماژول‌های دامنه‌ای که ماژول Edge به‌صورت `sync` صدا می‌زند در `inProcessModules` هاست `edge` آمده‌اند ⚙️ (هشدار)
- [ ] **G7-SEC:** در صورت وجود ماژول `isEdge: true`، `security.partnerTrust` (`owner`, `policy`) الزامی است ⚙️ و `rejectionAudit` توصیه می‌شود ⚙️ (هشدار)
- [ ] **G7-SEC:** در صورت وجود هاست `api`، `security.humanAccess` و `security.audit` بررسی می‌شوند ⚙️ (هشدار)
- [ ] **G7-INFRA:** اقلام `Approved`/`Proposed` فقط از سرویس‌های `approved` در `infrastructure-inventory.yaml` باشند ⚙️
- [ ] **G7-INFRA:** هر سرویس خارج از Inventory فقط با `status: NeedsOperatorApproval` **و `questionId` (`Q-XXX`)** مجاز است ⚙️
- [ ] **G7-INFRA:** `topology` و `postgresMode` مشخص یا با `topologyQuestionId`/`postgresModeQuestionId` لینک شده‌اند ⚙️ (هشدار)

## G8. اسناد، هم‌ترازی و Zero-Drift
- [ ] `module-catalog.md` (هم‌تراز با `tests/architecture/`) و `entity-ownership.md` دقیقاً با `architecture.model.yaml` همخوان‌اند
- [ ] فایل‌های `src-tree.md`، `scaffold-commands.md`، `features/*.md` و `README.md` با `validate_model.py --strict --render` تولید شده‌اند (بدون دست‌نویس)
- [ ] فایل‌های زائد قدیمی (`state-diagrams.md`، `module-dependencies.md`، `screaming-architecture.md`، `entity-coverage.md`، `database-isolation.md`) تولید نشده‌اند
- [ ] هر تصمیم ساختاری و زیرساختی مهم ADR دارد، با گزینه‌های ردشده و پیامدها
- [ ] چرخهٔ داوری بی‌طرف از سقف حداکثر ۲ دور بازممیزی عبور نکرده و Trade-Offهای مستندشدهٔ اپراتور در ADRها رعایت شده‌اند

## G9. خودارزیابی نهایی
1. آیا جایی حدس زدم و آن را فرض اعلام نکردم؟
2. آیا همهٔ سؤال‌ها را با کارت توضیح سادهٔ فارسی پرسیدم؟
3. آیا ماژول تکنیکال پنهان، فراخوانی Slice-به-Slice یا تکه‌تکه کردن Incremental دارم؟
4. آیا همهٔ موجودیت‌های جریان‌محور State Machine کامل دارند؟
5. آیا `validate_model.py --strict` با صفر Error/Warning پاس شده و `--render` اجرا شده است؟

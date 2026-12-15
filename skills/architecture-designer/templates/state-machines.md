# ماشین‌های وضعیت دامنه (Domain State Machines)

> **منبع حقیقت:** `docs/architecture/architecture.model.yaml` (بخش `stateMachines`)
> **هدف:** تعریف دقیق، یکپارچه و بدون ابهام چرخهٔ عمر تمام موجودیت‌های جریان‌محور، جلوگیری از `if/else`های
> پراکنده در `Orchestrator`ها و تضمین سلامت گراف وضعیت‌ها پیش از تولید کد.
> **الگوی پایتون:** گذارها را با جدول صریح و Enum در دامنه پیاده کن و تغییر وضعیت را به گذار معتبر محدود کن.
> (بدون کتابخانهٔ بیرونی و بدون `throw Exception` برای گذارهای نامعتبر — بازگشت `Result`).

---

## ۱. فهرست ماشین‌های وضعیت محصول

| نام State Machine | ماژول مالک | موجودیت / Aggregate | وضعیت شروع | وضعیت‌های پایانی (`Terminal`) | تعداد وضعیت / گذار | منبع |
| :--- | :--- | :--- | :---: | :--- | :---: | :--- |
| `OrderLifecycle` | `Orders` | `Order` | `Draft` | `Shipped`, `Cancelled` | 5 / 7 | `{Brief#3, PITCH-001}` |

---

## ۲. جزئیات هر ماشین وضعیت

> برای تولید مستقیم بخش نمودار و جدول گذارها از روی مدل می‌توانید از `python scripts/validate_model.py architecture.model.yaml --state-machines` استفاده کنید.

### OrderLifecycle

مالک `Orders`، موجودیت `Order`، آغاز `Draft`، پایان `Shipped` و `Cancelled`.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Draft
    Draft --> Submitted: Submit
    Draft --> Submitted: Submit From Partner
    Draft --> Cancelled: Cancel
    Submitted --> Processing: Start Processing
    Submitted --> Cancelled: Cancel
    Processing --> Shipped: Ship
    Processing --> Cancelled: Cancel
    Shipped --> [*]
    Cancelled --> [*]
```

#### ماتریس گذارهای مجاز

| از وضعیت (`From`) | محرک (`Trigger`) | به وضعیت (`To`) | Slice محرک | پیش‌شرط / Guard | رویداد خروجی (`Emits`) | کد خطای گذار نامعتبر |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `Draft` | `Submit` | `Submitted` | `SubmitOrder` | قلم کاتالوگ فعال و معتبر است | `OrderSubmittedEvent` | `Orders.InvalidStateTransition` |
| `Draft` | `SubmitFromPartner` | `Submitted` | `SubmitPartnerOrder` | درخواست شریک معتبر و قلم کاتالوگ فعال است | `OrderSubmittedEvent` | `Orders.InvalidStateTransition` |
| `Draft` | `Cancel` | `Cancelled` | `CancelOrder` | — | `OrderCancelledEvent` | `Orders.InvalidStateTransition` |
| `Submitted` | `StartProcessing` | `Processing` | `StartOrderProcessing` | — | `OrderProcessingStartedEvent` | `Orders.InvalidStateTransition` |
| `Submitted` | `Cancel` | `Cancelled` | `CancelOrder` | — | `OrderCancelledEvent` | `Orders.InvalidStateTransition` |
| `Processing` | `Ship` | `Shipped` | `ShipOrder` | اطلاعات ارسال کامل است | `OrderShippedEvent` | `Orders.InvalidStateTransition` |
| `Processing` | `Cancel` | `Cancelled` | `CancelOrder` | هنوز به شرکت حمل تحویل نشده است | `OrderCancelledEvent` | `Orders.InvalidStateTransition` |

#### نگاشت فایل‌ها برای ایجنت پیاده‌سازی (`arch.generic.md`)

- `src/orders/domain/aggregates/order.py`
- `src/orders/domain/value_objects/order_state.py`
- `src/orders/domain/events.py`
---

## ۳. قواعد رفتار خطا، تکرارپذیری (Idempotency) و پیام‌های خارج از ترتیب

| رخداد | رفتار مجاز روی وضعیت و سابقه |
| :--- | :--- |
| **پیام تکراری (Duplicate)** | `{ثبت ارجاع به سابقه و بازگرداندن آخرین وضعیت؛ بدون ایجاد گذار دوباره}` |
| **پیام خارج از ترتیب (Out-of-Order)** | `{حفظ آخرین وضعیت معتبر و ثبت رخداد برای پیگیری/بازپخش؛ ممنوعیت عقب‌گرد وضعیت پایانی}` |
| **خطای موقت یا Timeout سامانهٔ بیرونی** | `{ثبت علت و زمان‌بندی تلاش مجدد در صف پایدار (Outbox/Worker) بدون از دست رفتن پیام پذیرفته‌شده}` |
| **رد قطعی / نقض قرارداد** | `{گذار صریح به وضعیت نیازمند اصلاح یا رد درخواست و ثبت خطای typed بدون بازفرستادن خودکار}` |

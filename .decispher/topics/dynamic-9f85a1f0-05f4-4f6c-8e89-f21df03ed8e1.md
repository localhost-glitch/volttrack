# dynamic-9f85a1f0-05f4-4f6c-8e89-f21df03ed8e1 — Bill Status Lifecycle and Overdue Derivation

Rules for computing bill statuses upon payment addition and deriving overdue status at read-time.

2 context units. Full bodies served via `get_context_for_topic({ topic: "dynamic-9f85a1f0-05f4-4f6c-8e89-f21df03ed8e1" })`.

## Spine (always applies)

### Bill status lifecycle and payment auto-status
Severity: CRITICAL · Status: active · Type: decision

BillStatus is draft | pending | paid | overdue | partial. Adding a payment recomputes bill status: totalPaid >= amount-0.01 → paid; totalPaid > 0 → partial; else keep prior. Effective display status uses getEffectiveStatus which also promotes past-due unpaid bills to overdue (draft stays draft).

## Units in this topic

- **Payment methods and cascading deletes** (id: d6ba2c95-3453-4f1f-9000-c8ec765f19b5) · decision · HIGH

For the full body of any unit: `get_decision({ decisionId: "<id>" })`.

For the curated topic context bundle: `get_context_for_topic({ topic: "dynamic-9f85a1f0-05f4-4f6c-8e89-f21df03ed8e1" })`.

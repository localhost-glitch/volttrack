<!-- DECISION-AA44502B -->
## Decision: Bill status lifecycle and payment auto-status

**Status**: Active  
**Date**: 2026-07-16  
**Severity**: Critical

**Files**:
- `src/types/index.ts`
- `src/context/AppContext.tsx`
- `src/lib/utils.ts`
- `src/pages/Bills.tsx`
- `src/pages/Payments.tsx`
- `src/pages/Dashboard.tsx`

### Context

**Decision:** BillStatus is draft | pending | paid | overdue | partial. Adding a payment recomputes bill status: totalPaid >= amount-0.01 → paid; totalPaid > 0 → partial; else keep prior. Effective display status uses getEffectiveStatus which also promotes past-due unpaid bills to overdue (draft stays draft).

---

<!-- DECISION-76BD18A4 -->
## Decision: Client-only localStorage persistence with seed data

**Status**: Active  
**Date**: 2026-07-16  
**Severity**: Critical

**Files**:
- `src/lib/storage.ts`
- `src/lib/seed.ts`
- `src/context/AppContext.tsx`
- `src/pages/Settings.tsx`

### Context

**Decision:** VoltTrack persists all app state in browser localStorage under key 'volttrack-data-v1'. There is no backend API. First load seeds demo meters/bills/payments/usage via createSeedData(); corrupt JSON falls back to seed. Export/import and reset-to-seed are supported in Settings.

---

<!-- DECISION-9C77480A -->
## Decision: No server mutations — do not introduce backend without decision

**Status**: Active  
**Date**: 2026-07-16  
**Severity**: Critical

**Files**:
- `src/lib/storage.ts`
- `README.md`

### Context

**Decision:** Do not add Express/Next API routes or databases for core CRUD unless a new explicit decision supersedes localStorage architecture. Features that need server (auth, multi-user sync) must be designed first.

---

<!-- DECISION-D6BA2C95 -->
## Decision: Payment methods and cascading deletes

**Status**: Active  
**Date**: 2026-07-16  
**Severity**: Critical

**Files**:
- `src/types/index.ts`
- `src/context/AppContext.tsx`
- `src/pages/Payments.tsx`

### Context

**Decision:** PaymentMethod is card | bank | cash | auto-pay | other. Payments store billId, amount, method, paidAt, optional reference/notes. deleteBill removes associated payments. deletePayment does not reverse bill status automatically (status stays until next payment add or manual bill edit).

---

<!-- DECISION-F54803E1 -->
## Decision: UI stack: React 19, Vite, Tailwind v4, Framer Motion, Recharts, React Router

**Status**: Active  
**Date**: 2026-07-16  
**Severity**: Warning

**Files**:
- `src/App.tsx`
- `src/pages/Landing.tsx`
- `src/components/ui/`
- `package.json`

### Context

**Decision:** SPA routes: / landing; /app dashboard; /app/bills, payments, usage, meters, analytics, settings. Shared UI primitives under components/ui (Button, Card, Modal, Input). Formatting helpers live in lib/utils (formatCurrency, formatKwh, statusColor).

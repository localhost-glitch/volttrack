# Unmapped Context

5 active context units in **grok** are not yet assigned to a topic.
Fetch any unit's full body via MCP. Review and assign these from the Unmapped Review Queue in the Decispher dashboard.

| Title | Type | Severity | MCP fetch |
|-------|------|----------|-----------|
| Bill status lifecycle and payment auto-status | decision | CRITICAL | `decispher.get_decision({ decisionId: "aa44502b-cd7d-45a9-a971-86b99a635013" })` |
| Client-only localStorage persistence with seed data | decision | CRITICAL | `decispher.get_decision({ decisionId: "76bd18a4-1221-4a1a-8b0d-5337bdec837d" })` |
| No server mutations — do not introduce backend without decision | constraint | CRITICAL | `decispher.get_decision({ decisionId: "9c77480a-363e-4020-81bf-8615784e4ab7" })` |
| Payment methods and cascading deletes | decision | HIGH | `decispher.get_decision({ decisionId: "d6ba2c95-3453-4f1f-9000-c8ec765f19b5" })` |
| UI stack: React 19, Vite, Tailwind v4, Framer Motion, Recharts, React Router | convention | MEDIUM | `decispher.get_decision({ decisionId: "f54803e1-5720-4268-a066-3f42f1e71df8" })` |

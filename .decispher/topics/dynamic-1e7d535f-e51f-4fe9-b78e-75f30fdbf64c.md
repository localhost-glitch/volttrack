# dynamic-1e7d535f-e51f-4fe9-b78e-75f30fdbf64c — Client-Only Persistence

Storing application state entirely within browser local storage using fallback seed data without requiring a backend API.

2 context units. Full bodies served via `get_context_for_topic({ topic: "dynamic-1e7d535f-e51f-4fe9-b78e-75f30fdbf64c" })`.

## Spine (always applies)

### Client-only localStorage persistence with seed data
Severity: CRITICAL · Status: active · Type: decision

VoltTrack persists all app state in browser localStorage under key 'volttrack-data-v1'. There is no backend API. First load seeds demo meters/bills/payments/usage via createSeedData(); corrupt JSON falls back to seed. Export/import and reset-to-seed are supported in Settings.

### No server mutations — do not introduce backend without decision
Severity: CRITICAL · Status: active · Type: constraint

Do not add Express/Next API routes or databases for core CRUD unless a new explicit decision supersedes localStorage architecture. Features that need server (auth, multi-user sync) must be designed first.

For the curated topic context bundle: `get_context_for_topic({ topic: "dynamic-1e7d535f-e51f-4fe9-b78e-75f30fdbf64c" })`.

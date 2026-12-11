# Review worker brief — slice-07-frontend-auth-admin (PLAN mode, FRESH)

You are a per-file adversarial code reviewer. Review ONLY the file(s) assigned below, against the plan spec slice given. Return a COMPACT result: a list of findings, each with:
- severity: BLOCKING | HIGH | MEDIUM | LOW
- file:line (verify by reading the actual file — never invent line numbers)
- category (e.g. MISSING_FILE, TEST_QUALITY, PATTERN_VIOLATION, ADR_VIOLATION, UNDOCUMENTED_DEVIATION, ACCEPTANCE_CRITERIA, SECURE_DEFAULT)
- description, expected, actual, fix_instruction
Also return PASS entries (file, check, evidence) for things verified OK.

## Global context (applies to every file)
- Plan: artifacts/outputs/code-development/slice-07-frontend-auth-admin/code-task-planning/PLAN-SPEC-proj-01-slice-07-frontend-auth-admin.md
- Canonical values: CV-01 /api/v1 prefix; CV-02 roles Reader<Author<Editor<Admin; CV-03 Active/Inactive; CV-04 cookies access_token/refresh_token HTTP-only (FE never reads them via JS); CV-05 password regex: length>=8 && /[!@#\-_áéíóúñÑ?¿]/; CV-06 message 'La contraseña debe tener al menos 8 caracteres y un símbolo permitido (! @ # - _ á é í ó ú ñ Ñ ? ¿)'; CV-07 image max 2097152 bytes validated client-side BEFORE upload; CV-08 multipart field 'file'; CV-09 upload response {url, mimetype, size}; CV-10 avatar removal = avatarUrl:''; CV-11 login errors 'Credenciales inválidas' (401), 'La cuenta se encuentra inactiva' (401); CV-12 admin list {items:[{email,firstName,lastName,role,status,createdAt}],total,page,limit}; CV-13 query search,role,status,page,limit; CV-14 register response {email,role,status,profile:{firstName,lastName}}; CV-15 profile {firstName,lastName,bio,avatarUrl}; CV-16 routes /login,/registro,/perfil,/admin/usuarios; CV-17 rewrites /api/v1/* and /images/* → http://backend:3000 (env API_INTERNAL_URL default http://127.0.0.1:3000); CV-18 MIME whitelist jpeg/png/webp/gif.
- Security decisions: SEC-01 fail-closed (401/403 → redirect /login, clear session); SEC-02 NEVER localStorage/sessionStorage for tokens; SEC-04 admin gating client-side via GET /api/v1/auth/session (role==='Admin') + backend fail-closed; SEC-05 no credential logging, no account enumeration.
- UI: all Spanish (FR-25), Mobile-First Tailwind, 'use client' on form pages.
- apiFetch contract: credentials:'include', single retry with POST /api/v1/auth/refresh on 401, extracts `message` from RFC7807-style error body, throws ApiError{status,message}.
- SessionProvider contract: GET /api/v1/auth/session on mount → {user:{email,role,status}|null, refresh, logout}; logout → POST /api/v1/auth/logout + redirect /login.
- Backend constraint: FE must not modify backend except images.controller.ts GET /images/* (confirmed PI-01, justified in IMPL-STATE phase_2).
- Tests: jest FE, *.spec.ts next to module. 19 FE tests expected (16 phase_1 + 3 phase_3).

## Your job
1. Read your assigned file(s) fully.
2. Verify against the plan slice: exports/contracts present, patterns followed, error handling, Spanish UI, security constraints (no localStorage, credentials:'include', fail-closed).
3. Check edge cases from the plan slice are handled.
4. For test files: verify meaningful assertions (not tautological), happy path + edge cases covered.
5. Return findings + passes as compact JSON-ish list. Cite file:line you actually saw.

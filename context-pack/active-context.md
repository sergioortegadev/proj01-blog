# Active Context — proj-01-slice-07-frontend-auth-admin

- step: planning (planning-code-tasks) — COMPLETED 2026-12-10
- modo: BUILD / BROWNFIELD / FULL_SDLC; PLAN-SPEC v1.0.0 + PLAN-AUDIT en artifacts/outputs/code-development/slice-07-frontend-auth-admin/code-task-planning/
- plan_status: CONDITIONAL (quality_score 100 = 22/22 V-checks; 0 blockers)
- alcance: SOLO US-01-04-FE (login/registro), US-01-06-FE (Mi Perfil), US-02-02-FE (admin usuarios) — frontend/ sobre esqueleto existente, API real /api/v1 (S1-S6)
- orden impuesto: US-01-04-FE → US-01-06-FE → US-02-02-FE (custom_message; coincide con dependencias cross_layer del manifest)
- 3 fases: phase_1 Capa transversal + login/registro (proxy rewrites next.config.ts, api-client con refresh ante 401, password-policy réplica LIT-04/05, session-context, componentes UI, vistas /login y /registro, jest FE); phase_2 Mi Perfil (datos, avatar 2 pasos con validación 2 MB en cliente, cambio de contraseña); phase_3 Admin usuarios (listado/buscador/filtros/paginación, cambio rol, activar/desactivar, gating Admin vía /auth/session)
- 18 CVs (literales verbatim: rutas API, mensajes de error, política de contraseñas, shapes de respuesta, whitelist MIME, proxy targets)
- 5 SEC decisions fail-closed (cookies HTTP-only LIT-20, sin localStorage REQ-SEC-02, gating Admin fail-closed, credenciales nunca en logs)
- open questions del plan: PI-01 (servido GET /images/* — ajuste mínimo backend condicional con fallback determinista), PI-02 (sin design specs → prosa de stories), IG-01 (avatar untested path), ASM-01..04
- decisiones aplicadas (citas): OQ-ad527dae, OQ-ec774682, OQ-93452b0f, OQ-314ad372, OQ-48535a51, OQ-45a92e6f, OQ-3fc8b66c, OQ-6292f98a, OQ-16f0b30f, OQ-168e5421, OQ-e9c34972, OQ-ec8cab4e
- siguiente paso: implementing-code sobre PLAN-SPEC-proj-01-slice-07-frontend-auth-admin.md

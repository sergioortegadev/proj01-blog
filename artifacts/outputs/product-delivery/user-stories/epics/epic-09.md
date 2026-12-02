# Sistema de Gestión de Blog (Headless CMS + SSR) — EPIC-09: Pie de página legal
epic: EPIC-09
priority: should_have
complexity: XS
personas: P-01 (Reader (Lector))
rsk_refs: —
asm_refs: —
source_frs: FR-26
nfr_dod: NFR-04 (Mobile-First y UI en español en el pie de página; estándar pendiente OQ-e9c34972)
literal_refs: —
fallback_refs: —

---

## US-09-01-FE: Pie de página global con copyright, enlaces legales y mapa del sitio
- tag: FE
- personas: P-01
- platforms: react-nextjs
- scope:
  - in: pie de página global presente en todas las páginas del sitio con información de copyright, enlaces legales (Términos y condiciones y Política de privacidad) y mapa/estructura básica del sitio
  - out: el contenido legal completo de los documentos enlazados (no definido en el brief), vistas privadas del Backoffice
- business_rules:
  - BR-01: given: cualquier página del sitio | when: se renderiza el pie de página | then: muestra información de copyright, enlaces legales (Términos y condiciones, Política de privacidad) y mapa/estructura básica del sitio
- sourced_constraints:
  - Enlaces legales obligatorios en el pie de página: Términos y condiciones y Política de privacidad | source_ref: PRD:constraint.regulatory
  - Interfaz completamente en español | source_ref: PRD:FR-25
  - Mobile-First con Tailwind CSS | source_ref: PRD:constraint.technical
- acceptance_criteria:
  - US-09-01-AC-01 [happy_path]: given: cualquier página del sitio | when: se renderiza el pie de página | then: muestra información de copyright, enlaces legales (Términos y condiciones, Política de privacidad) y mapa/estructura básica del sitio (FR-26-AC-01)
  - US-09-01-AC-02 [visual_states]: given: el pie de página | when: se renderiza en desktop y en móvil | then: se adapta a cada viewport (Mobile-First) y todos sus textos y enlaces están en español (FR-25-AC-01)
  - US-09-01-AC-03 [api_network_error]: given: el pie de página es estático y no depende del backend | when: el backend no responde | then: el pie de página se renderiza igualmente en todas las páginas
  - US-09-01-AC-04 [visual_states]: given: un enlace legal | when: se activa | then: navega a la sección o documento correspondiente del mapa del sitio
- fallback_behavior:
  - NFR-04: sin estándar de accesibilidad comprometido; Mobile-First y español sin certificación formal (OQ-e9c34972)
- dod: code_review, visual_qa, responsive, accessibility
- traceability:
  - fr: FR-26, FR-25
  - nfr: NFR-04
  - jtbd: JTBD-01
  - rsk: —
  - asm: —
  - kpi: —
- assumptions: none
- status: complete

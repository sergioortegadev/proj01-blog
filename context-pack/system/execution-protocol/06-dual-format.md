> **Execution Protocol section file — §6 Dual-Format Input Detection.** Routing lives in [`execution-protocol.md`](../execution-protocol.md); §2, §10.5, and §11 are each in their own file under `execution-protocol/`. § numbering is preserved.

## 6. Dual-Format Input Detection

All skills support two input formats. Detection is automatic.

| Format | Signal | Handling |
|--------|--------|---------|
| Agent-native | Single `*-SPEC-*.md` in input folder | Parse structured sections directly |
| Legacy | Multiple numbered files (00-XX) in input folder | Read index (00-*), then load files on demand |

Agent-native is preferred. Legacy is for backward compatibility.

---


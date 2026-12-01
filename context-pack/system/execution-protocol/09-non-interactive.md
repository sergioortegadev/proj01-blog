> **Execution Protocol section file — §9 Non-Interactive Execution.** Routing lives in [`execution-protocol.md`](../execution-protocol.md); §2, §10.5, and §11 are each in their own file under `execution-protocol/`. § numbering is preserved.

## 9. Non-Interactive Execution

When invoked by an automated capability step, this skill runs in non-interactive mode:
- Do NOT ask clarifying questions or pause for human input
- Make reasonable assumptions based on the provided parameters
- Document any assumptions in the output under `## Assumptions` or in `open_questions`
- If blocked by missing required information, write a Gap Report and EXIT — do not improvise

---


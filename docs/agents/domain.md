# Domain docs

This is a single-context repository. Before exploring or changing an area,
engineering skills should read:

- root `CONTEXT.md` for the domain glossary and system boundaries;
- the ADRs under `docs/adr/` that touch the area being changed.

If a referenced domain document does not exist, proceed without creating one
upfront. Domain documentation grows only when a real term or decision is
resolved.

Use the glossary's vocabulary in tests, implementation, issues, and plans. Do
not drift to synonyms that `CONTEXT.md` explicitly avoids. If proposed work
conflicts with an ADR, surface that conflict instead of silently overriding the
decision.

# ADR 0001 — Isolate prototypes from live SatGlobe
Status: proposed baseline
Context: visual exploration must not interrupt verified production services.
Decision: standalone prototype, synthetic data, no live API calls. Review real architecture before integration.
Consequences: safe iteration; integration is a later explicit task.

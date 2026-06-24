# Progressive Casting State Machine

This document formalizes how circles appear over time during casting and how partial structures behave.

## 1) State Model

Allowed states:

- `incomplete` (no stable closure path yet)
- `stable_partial` (safe to hold, not executable)
- `unstable_partial` (drift/backlash risk)
- `sealed` (execution ring closed, ready)
- `executed` (effect released)
- `dissolved` (structure terminated)

Only `sealed -> executed` may release a spell effect.

## 2) Transition Rules

```mermaid
flowchart TD
  startCast[BeginCast] --> incompleteState[incomplete]
  incompleteState --> stablePartial[stable_partial]
  incompleteState --> unstablePartial[unstable_partial]
  stablePartial --> sealedState[sealed]
  unstablePartial --> dissolvedState[dissolved]
  stablePartial --> dissolvedState
  sealedState --> executedState[executed]
  executedState --> dissolvedState
```

Transition constraints:

1. `incomplete -> stable_partial` requires center + domain ring lock.
2. `incomplete -> unstable_partial` occurs when required token class conflicts or containment is open under high load.
3. `stable_partial -> sealed` requires all mandatory ring slots bound and execution closure sigil present.
4. `unstable_partial` cannot transition to `sealed` without a corrective bind operation (`or`) and containment hardening.

## 3) Spoken Reveal Classes

Incantation phrases are grouped by reveal class, not raw length.

- **Domain phrase** (e.g., `Ignar`) -> reveals center + ring 1 domain segment.
- **Force phrase** (e.g., `Motir`) -> reveals ring 2 force segment and domain-force bridge.
- **Morph phrase** (e.g., `Formor`) -> reveals ring 3 morphology segment.
- **Target phrase** (e.g., `Ad hostem`) -> reveals ring 4 targeting segment and vectors.
- **Constraint phrase** (e.g., durability or containment clause) -> reveals ring 5.
- **Seal phrase** (e.g., `Fer`) -> closes ring 6 and transitions toward `sealed`.

## 4) Partial Circle Behavior

## 4.1 Safe Partial Conditions (`stable_partial`)

Must satisfy:

- center intent present,
- at least one valid domain segment,
- no conflicting polarity pair (`constructive` + `reductive`) unresolved,
- containment not explicitly `open` while force load exceeds threshold.

## 4.2 Unstable Partial Conditions (`unstable_partial`)

Triggered by any:

- unresolved contradictory operations (`ar` with `un` in same unresolved chain),
- targeting vector present before domain lock,
- execution seal attempted with missing required ring bindings.

## 4.3 Backlash Model

Backlash risk score:

`risk = (missingRequiredSlots * 0.2) + (polarityConflicts * 0.25) + (forceLoad * (1 - stabilityReserve))`

- if `risk >= 1.0`, forced `dissolved` with backlash event
- if `0.6 <= risk < 1.0`, unstable flicker; caster may recover with bind/containment phrases

## 5) Compression (Master Casting)

Compression allows skipped speech but not skipped semantics.

Rule:

- Omitted spoken classes are reconstructed from mental intent and canonical defaults before sealing.
- If reconstructed structure matches canonical requirements, final `CircleIR` is identical to verbose casting.

## 6) Interruptions and Recovery

- interruption in `incomplete`: immediate `dissolved`.
- interruption in `stable_partial`: hold for `grace_ticks` if containment >= `bounded`.
- interruption in `sealed`: if trigger already armed, transition to `executed`; else revert to `stable_partial` for short recovery window.

Suggested defaults:

- `grace_ticks = 3`
- `recovery_ticks = 2`

## 7) Animation Build Order (Renderer Contract)

For deterministic visual progression:

1. Fade in center glyph.
2. Sweep-in arcs for revealed ring segments.
3. Spawn nodes/runes.
4. Draw inter-ring bridges.
5. Close execution ring with seal notch.
6. Emit execution pulse.

Each reveal event is represented as:

```json
{
  "tick": 4,
  "phase": "binding",
  "token": "form:lance",
  "state_after": "stable_partial"
}
```

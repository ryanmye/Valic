# Valic Magic Circle System

Formal fantasy magic system where the **circle is the spell** and language is the interface.

## What This Repo Contains

- `docs/magic-circle-system.md`: canonical worldbuilding + formal architecture
- `docs/rendering-algorithm.md`: deterministic parse/normalize/layout/render pipeline
- `docs/progressive-casting.md`: partial-circle state machine and reveal behavior
- `spec/spell.schema.json`: machine-readable spell schema
- `spec/lexicon.json`: ontology, tokens, recipes, and glyph mappings
- `examples/spells.json`: canonical examples and test vectors

## Core Principle

- The incantation is not the spell.
- The magic circle is the executable structure.
- Valic, Arcane Syntax, and True Names all compile to the same canonical `CircleIR`.

## Canonical Circle Architecture

1. `Center` Intent Core
2. `Ring 1` Domain Ring
3. `Ring 2` Force Ring
4. `Ring 3` Morphology Ring
5. `Ring 4` Targeting Ring
6. `Ring 5` Constraint Ring
7. `Ring 6` Execution Ring

This hierarchy supports deterministic generation and inspectability.

## Quick Example

Three equivalent notations should converge to one canonical circle:

- Valic: `Ignar Motir Formor Ad hostem Fer`
- Arcane: `DOMAIN: IGN; FORCE: MOT; FORM: LANCE; VECTOR: FORWARD; ...`
- True Name path: `Aesh Motir Lance Fer`

Expected canonical output key:

- `equivalence_class`: `manifest:ign:mot:lance:forward:instant:launch`
- `canonical_id`: `e4e1a27402c668f1`

See `examples/spells.json` for full structures.

## Procedural Generation Contract

Input spell specs should:

1. parse to `IntentIR`,
2. normalize to canonical `CircleIR`,
3. compile to geometry-ready `RenderIR`,
4. render deterministically in SVG/Canvas/WebGL.

Equivalent intent must produce the same `canonical_id`.

## Minimal Canonical Spec Example

```json
{
  "version": "1.0.0",
  "input": {
    "layer": "canonical",
    "notation": "fire lance"
  },
  "intent": {
    "core_intent": "manifest",
    "domains": {"primary": "ign"},
    "forces": ["mot"],
    "morphology": {"form": "lance", "transform": "none"},
    "targeting": {"source": "self", "target_class": "single_entity", "vector": "forward", "scope": "line"},
    "constraints": {"duration": "instant", "stability": "balanced", "containment": "bounded"},
    "execution": {"trigger": "spoken_seal", "mode": "launch", "closure_sigil": "fer"}
  },
  "compile": {
    "canonical_id": "e4e1a27402c668f1",
    "normalization": {"defaults_applied": [], "sorted_keys": true},
    "layout": {"ring_count": 6, "angular_slots": 72, "seed": 0}
  }
}
```

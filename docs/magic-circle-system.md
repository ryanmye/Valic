# Magic Circle System Specification

## 1) Core Principle

In Valic practice, spoken language is an interface, not the spell itself.

- The executable artifact is the **magic circle**.
- Incantations (Layer I), Arcane Syntax (Layer II), and True Names (Layer III) all compile into the same canonical circle structure.
- A valid cast is the successful construction and closure of that structure.

---

## 2) Canonical Ontology

### 2.1 Primordial Elements (base domains only)

- `ign` Fire
- `aqu` Water
- `terr` Earth
- `vent` Air
- `aeth` Aether
- `lux` Light
- `umbr` Dark

These are irreducible. All other elemental-looking effects are compositions.

### 2.2 Forces

- `mot` Motion
- `grav` Gravity
- `temp` Time
- `spat` Space
- `son` Sound
- `nexus` Connection
- `sig` Containment

Forces are operators over domains, not domains themselves.

### 2.3 Living Domains

- `vit` Life
- `anim` Spirit
- `mens` Mind
- `sangu` Blood

### 2.4 Abstract Domains

- `form` Shape
- `ver` Truth
- `null` Negation

### 2.5 Operations (Valic suffixes)

- `ar` create
- `or` bind
- `ir` direct
- `el` expand
- `un` dissolve
- `eth` transform
- `ath` strengthen
- `is` perceive

Operations are stage instructions for circle evolution.

---

## 3) Revised Circle Architecture (Canonical Layers)

The design keeps your hierarchical intent but splits execution responsibilities for stronger determinism.

1. **Center: Intent Core**
   - One glyph representing spell family (manifest, alter, perceive, bind, negate).
2. **Ring 1: Domain Ring**
   - Encodes primary and secondary domains (element/living/abstract).
3. **Ring 2: Force Ring**
   - Encodes force operators and precedence.
4. **Ring 3: Morphology Ring**
   - Encodes form/shape profile, transform type, and derived-phenomenon recipe markers.
5. **Ring 4: Targeting Ring**
   - Encodes source anchor, target class, vector, and scope.
6. **Ring 5: Constraint Ring**
   - Encodes duration, stability controls, safety bounds, and containment.
7. **Ring 6: Execution Ring**
   - Encodes trigger mode, activation sequence, and closure signature.

This preserves inspectability while making compile and render stages cleaner.

---

## 4) Visual Grammar

## 4.1 Primitive Glyphs

- `circle`: containment, continuity, closed state
- `triangle`: projection, directional output
- `square`: anchoring, structural stability
- `hexagon`: synthesis/composition
- `spiral`: transformation over time/order
- `radialLine`: vector or relation edge
- `arc`: partial application / staged completion
- `node`: parameter slot (typed by marker style)
- `rune`: lexical token from Valic/Arcane/True Name set

## 4.2 Primitive Modifiers

- stroke weight -> energy magnitude tier
- stroke pattern (`solid`, `dashed`, `dotted`) -> certainty / persistence class
- clockwise orientation -> constructive polarity
- counterclockwise orientation -> reductive polarity
- fill density -> stability reserve
- node cap (`dot`, `diamond`, `bar`) -> scalar, categorical, or boolean parameter

## 4.3 Combination Rules

1. Ring-local ordering is deterministic by canonical token sort key.
2. Higher-priority operators occupy lower angle indices (clockwise from north).
3. Compositions create bridge arcs between participating segments.
4. Any unresolved required slot renders as an open arc (incomplete spell).
5. A circle is executable only when the execution ring closure mark is present and all mandatory slots are bound.

---

## 5) Language Layer Compilation

## 5.1 Layer I: Valic (ritual speech)

Valic roots + suffix operations parse into intents.

Example:
- `ignar` -> `{domain: ign, operation: ar}`
- `motir` -> `{force: mot, operation: ir}`

## 5.2 Layer II: Arcane Syntax

Direct low-level field mapping.

Example:
- `SOURCE: THERMAL` -> source profile in Targeting Ring
- `FORM: SPEAR` -> morphology profile
- `VECTOR: FORWARD` -> targeting vector

## 5.3 Layer III: True Names

True Names are high-authority aliases for canonical domain/operator bundles.

Example:
- `Aesh` expands to `ign` with default high-purity fire profile.

True Names may skip verbal intermediate stages but must still compile to a full canonical circle.

---

## 6) Derived Phenomena (Composition, Never New Base Elements)

Derived effects are typed recipes:

- `ice` = `aqu` + (`temp` as cooling transform) + optional `sig` stabilization
- `lightning` = `vent` + `ign` + high-gradient `mot`
- `magma` = `ign` + `terr` + viscous-form transform
- `mist` = `aqu` + `vent` + dispersion profile
- `metal` = `terr` + `sig` + density strengthen

Rendering rule: derived recipes are shown as linked multi-domain segments, not single standalone elemental sigils.

---

## 7) Progressive Construction Semantics

Casting reveals layers progressively, but final geometry depends only on canonical spell structure.

Phases:
1. `seeded`: center glyph appears.
2. `framing`: domain/force arcs appear.
3. `binding`: morphology + targeting links appear.
4. `constraining`: constraints lock in.
5. `sealed`: execution ring closes.
6. `executed`: release event.
7. `dissolved` or `persistent`.

Partial behavior:
- Missing required fields -> unstable open arcs with leakage risk.
- Missing optional fields -> defaults inferred.
- Interrupted pre-seal -> no execution, structure dissipates or backlashes by stability score.

---

## 8) Compression Rules

Expert casters may omit spoken components when mentally supplying omitted tokens.

Constraint:
- Omission changes cast workflow only.
- Normalization must reconstruct identical canonical `CircleIR`.
- Therefore, identical intent always yields identical final geometry.

---

## 9) Similarity Guarantees

To ensure similar spells produce similar circles:

1. Ring topology is fixed.
2. Token placement uses stable hashing and canonical sorting.
3. Minor intent deltas modify only local segments/runes.
4. Recipe-based derivations preserve parent domains visibly.

Practical effect:
- Fire bolt vs fire lance share most rings; differ mainly in morphology/targeting segments.

---

## 10) Canonical Intermediate Representations

Three compile targets are required.

### 10.1 `IntentIR`

Normalized logical request independent of source language.

### 10.2 `CircleIR`

Fully expanded canonical spell structure, including inferred defaults and resolved recipes.

### 10.3 `RenderIR`

Geometry-ready primitives (rings, arcs, glyph instances, labels, animation steps).

---

## 11) Deterministic Execution Contract

Given equivalent semantic intent:

- Parser output (`IntentIR`) is equivalent.
- Canonical normalizer produces byte-equal `CircleIR`.
- Layout compiler produces byte-equal `RenderIR`.
- Emitters produce geometrically equivalent output (within floating precision tolerance).

This defines magic circles as executable logic rather than decoration.

---

## 12) Inspectability Checklist (In-World Training Standard)

A trained mage must infer from geometry alone:

- Primary/secondary domains
- Active forces
- Transform class
- Energy source class
- Targeting mode/vector
- Duration and persistence
- Stability / containment confidence

If any item is not inferable, the circle fails specification compliance.

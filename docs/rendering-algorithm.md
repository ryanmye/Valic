# Deterministic Rendering Algorithm

This document defines how a canonical spell object is compiled into reproducible geometry.

## 1) Compile Pipeline

1. Parse source notation (`valic`, `arcane`, `true_name`, `canonical`) into `IntentIR`.
2. Normalize `IntentIR` into canonical `CircleIR`.
3. Compile `CircleIR` into geometry-oriented `RenderIR`.
4. Emit drawing primitives for SVG, Canvas, or WebGL.

Each stage must be pure and deterministic.

## 2) Intermediate Representations

## 2.1 `IntentIR` (semantic)

```json
{
  "core_intent": "manifest",
  "domains": {"primary": "ign", "secondary": ["vent"]},
  "forces": ["mot"],
  "morphology": {"form": "lance", "transform": "none", "profile": "turbulent"},
  "targeting": {"source": "self", "target_class": "single_entity", "vector": "forward", "scope": "line"},
  "constraints": {"duration": "instant", "stability": "balanced", "containment": "bounded"},
  "execution": {"trigger": "spoken_seal", "mode": "launch", "closure_sigil": "fer"}
}
```

## 2.2 `CircleIR` (canonical)

`CircleIR` must include inferred defaults, sorted arrays, and recipe expansion.

```json
{
  "canonical_id": "2e3f24db7c95ae09",
  "rings": {
    "domain": ["ign", "vent"],
    "force": ["mot"],
    "morphology": ["form:lance", "transform:none", "profile:turbulent"],
    "targeting": ["source:self", "target:single_entity", "vector:forward", "scope:line"],
    "constraint": ["duration:instant", "stability:balanced", "containment:bounded"],
    "execution": ["trigger:spoken_seal", "mode:launch", "seal:fer"]
  },
  "defaults_applied": ["constraints.safety_limit=0.65", "layout.angular_slots=72"],
  "equivalence_class": "manifest:ign+vent:mot:lance:forward:launch"
}
```

## 2.3 `RenderIR` (geometry)

```json
{
  "frame": {"width": 1024, "height": 1024, "cx": 512, "cy": 512},
  "rings": [{"index": 1, "radius": 132, "thickness": 14}],
  "segments": [{"ring": 1, "start": -1.5707963, "end": -1.0471976, "token": "ign"}],
  "glyphs": [{"kind": "triangle", "x": 620.5, "y": 399.4, "angle": 0.25}],
  "edges": [{"from": "domain:ign", "to": "force:mot", "kind": "bridge_arc"}],
  "animation_steps": [{"phase": "seeded", "visibleTokens": ["core_intent"]}]
}
```

## 3) Canonical Normalization Rules

1. Expand True Name aliases to explicit domain defaults.
2. Expand derived phenomena recipes into base domains + forces.
3. Apply defaults for omitted optional fields.
4. Remove duplicates and sort token arrays by canonical key.
5. Compute `equivalence_class` string from sorted canonical fields.
6. Compute `canonical_id = HEX64(SHA-256(equivalence_class + version))[:16]`.

## 4) Stable Ordering and Placement

- Angular origin is north (`-pi/2`).
- Direction is clockwise.
- Slot count defaults to `72`, configurable but fixed per render.
- Token slot index:
  - `index = hash(token + canonical_id + ring_name) % slot_count`
  - Resolve collisions by linear probing clockwise.

This ensures deterministic and local visual variation.

## 5) Ring Geometry (SVG-friendly)

Let:

- `R0` = core radius (`96`)
- `gap` = ring gap (`18`)
- `thickness` = ring stroke thickness (`14`)
- ring radius `r(i) = R0 + i * (thickness + gap)` for `i = 1..6`

Segment arc coordinates:

- `x = cx + r * cos(theta)`
- `y = cy + r * sin(theta)`

Node radius:

- `node_r = clamp(thickness * 0.33, 3, 8)`

Bridge arc radius:

- `bridge_r = (r(i) + r(i+1)) / 2`

## 6) Primitive Mapping Rules

- domain tokens -> ring 1 rune + domain glyph marker
- force tokens -> ring 2 rune + radial line overlays
- morphology tokens -> ring 3 shape overlays (`triangle/square/spiral/hexagon`)
- targeting tokens -> ring 4 arrows / direction ticks
- constraints -> ring 5 stroke pattern and node caps
- execution -> ring 6 closure notch and seal rune

## 7) Emission Targets

## 7.1 SVG

- Emit groups: `g#ring-1` ... `g#ring-6`, `g#bridges`, `g#labels`.
- Use path arcs (`A rx ry`) for segments.
- Use deterministic ids: `id="token-domain-ign"`.

## 7.2 Canvas

- Replay `RenderIR` in deterministic draw order:
  1) base rings
  2) segments
  3) glyphs
  4) bridges
  5) labels

## 7.3 WebGL

- Convert segments and glyphs to indexed meshes.
- Keep token ordering stable before buffering.

## 8) Pseudocode (Language-Agnostic)

```text
function compileSpell(input):
  intent = parseToIntentIR(input)
  circle = normalizeToCircleIR(intent)
  render = layoutToRenderIR(circle)
  return { intent, circle, render }

function normalizeToCircleIR(intent):
  expanded = expandTrueNamesAndRecipes(intent)
  withDefaults = applyDefaults(expanded)
  sorted = sortCanonical(withDefaults)
  eqClass = buildEquivalenceClass(sorted)
  id = shortHash(eqClass + "1.0.0")
  return { canonical_id: id, ...sorted, equivalence_class: eqClass }

function layoutToRenderIR(circle):
  rings = buildRings(circle, baseRadius=96, gap=18, thickness=14)
  placement = placeTokensDeterministically(circle, rings, slots=72)
  bridges = buildSemanticBridges(circle, placement)
  animation = buildProgressiveSequence(circle)
  return { frame, rings, placement.segments, placement.glyphs, bridges, animation }
```

## 9) Similarity Metric

For two canonical spells A and B:

- `ringOverlap = jaccard(tokensByRingA, tokensByRingB)`
- `geometryDelta = normalizedAngularEditDistance(segmentsA, segmentsB)`
- `bridgeOverlap = jaccard(bridgesA, bridgesB)`

Final score:

`similarity = 0.5 * ringOverlap + 0.3 * (1 - geometryDelta) + 0.2 * bridgeOverlap`

This metric can be used for content generation, indexing, and spell-family clustering.

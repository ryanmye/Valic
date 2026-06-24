export type InputLayer = 'valic' | 'arcane' | 'true_name' | 'canonical'

export type CoreIntent = 'manifest' | 'alter' | 'bind' | 'perceive' | 'negate'

export interface IntentIR {
  core_intent: CoreIntent
  domains: {
    primary: string
    secondary?: string[]
    derived_phenomenon?: string
    true_name_overrides?: string[]
  }
  forces: string[]
  operations?: string[]
  morphology: {
    form: string
    transform: string
    profile?: string
  }
  targeting: {
    source: string
    target_class: string
    vector: string
    scope: string
  }
  constraints: {
    duration: string
    stability: string
    containment: string
    safety_limit?: number
  }
  execution: {
    trigger: string
    mode: string
    closure_sigil: string
  }
}

export interface SpellSpec {
  version: '1.0.0'
  input: {
    layer: InputLayer
    notation: string
    tokens?: string[]
  }
  intent: IntentIR
  compile: {
    canonical_id: string
    normalization: {
      defaults_applied: string[]
      sorted_keys: boolean
      equivalence_class?: string
    }
    layout: {
      ring_count: number
      angular_slots: number
      seed: number
    }
  }
}

export interface CircleIR {
  canonical_id: string
  equivalence_class: string
  rings: {
    domain: string[]
    force: string[]
    morphology: string[]
    targeting: string[]
    constraint: string[]
    execution: string[]
  }
  defaults_applied: string[]
}

export interface Segment {
  id: string
  ringIndex: number
  token: string
  startAngle: number
  endAngle: number
  color: string
}

export interface Glyph {
  id: string
  kind: 'circle' | 'triangle' | 'square' | 'hexagon' | 'spiral' | 'rune'
  x: number
  y: number
  angle: number
  token: string
}

export interface Bridge {
  id: string
  from: string
  to: string
  ringIndex: number
  angle: number
}

export interface RenderIR {
  frame: {
    width: number
    height: number
    cx: number
    cy: number
  }
  rings: Array<{
    index: number
    radius: number
    thickness: number
  }>
  segments: Segment[]
  glyphs: Glyph[]
  bridges: Bridge[]
  animation_steps: Array<{
    tick: number
    phase: string
    visibleTokens: string[]
    state_after: string
  }>
}

export interface CompileResult {
  spec: SpellSpec
  intent: IntentIR
  circle: CircleIR
  render: RenderIR
  warnings: string[]
}

export interface TokenCatalog {
  domains: string[]
  forces: string[]
  operations: string[]
  forms: string[]
  transforms: string[]
  sources: string[]
  targetClasses: string[]
  vectors: string[]
  scopes: string[]
  durations: string[]
  stabilities: string[]
  containments: string[]
  triggers: string[]
  modes: string[]
}

export interface LexiconResource {
  version: string
  domains: {
    primordial_elements: Record<string, string>
    living_domains: Record<string, string>
    abstract_domains: Record<string, string>
  }
  forces: Record<string, string>
  operations: Record<string, { name: string; class: string }>
  true_names: Record<string, { domain: string; defaults: Record<string, string> }>
  derived_phenomena: Record<string, { domains: string[]; forces: string[]; morphology_profile: string }>
  ring_architecture: string[]
  glyph_primitives: Record<string, string>
}

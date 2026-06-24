import { create } from 'zustand'
import { compileSpell } from '../compiler'
import { getSpecReconciliationWarnings } from '../data/resources'
import { inputLayerForMode, parseByMode, type TextMode } from '../parsers'
import type { CompileResult, IntentIR } from '../types'
import { defaultIntent } from '../parsers/base'

const defaultTextByMode: Record<TextMode, string> = {
  valic: 'Ignar Motir Formor Ad hostem Fer',
  arcane: 'DOMAIN: IGN; FORCE: MOT; FORM: LANCE; VECTOR: FORWARD; EXECUTION: LAUNCH',
  python_dsl: "spell(element='ign', forces=['mot'], form='lance', vector='forward')",
  raw_json:
    '{"core_intent":"manifest","domains":{"primary":"ign"},"forces":["mot"],"morphology":{"form":"lance","transform":"none"},"targeting":{"source":"self","target_class":"single_entity","vector":"forward","scope":"line"},"constraints":{"duration":"instant","stability":"balanced","containment":"bounded"},"execution":{"trigger":"spoken_seal","mode":"launch","closure_sigil":"fer"}}',
  natural: 'Create a forward fire lance with motion and seal it for launch.',
}

type RingLane = 'domain' | 'force' | 'morphology' | 'targeting' | 'constraint' | 'execution'

interface SpellStore {
  mode: TextMode
  modeText: Record<TextMode, string>
  intent: IntentIR
  result: CompileResult | null
  compileWarnings: string[]
  selectedTick: number
  isPlaying: boolean
  activeHoverToken: string | null
  ringDraft: Record<RingLane, string[]>
  setMode: (mode: TextMode) => void
  setModeText: (mode: TextMode, value: string) => void
  compileFromMode: () => Promise<void>
  setIntentPatch: (patch: Partial<IntentIR>) => Promise<void>
  addTokenToLane: (lane: RingLane, token: string) => Promise<void>
  removeTokenFromLane: (lane: RingLane, token: string) => Promise<void>
  setSelectedTick: (tick: number) => void
  setIsPlaying: (playing: boolean) => void
  setActiveHoverToken: (token: string | null) => void
  importSpec: (payload: string) => Promise<void>
  hydrateFromIntent: (intent: IntentIR) => Promise<void>
}

function laneToIntentMutator(intent: IntentIR, lane: RingLane, values: string[]): IntentIR {
  const next = structuredClone(intent)
  if (lane === 'domain') {
    next.domains.primary = values[0] ?? next.domains.primary
    next.domains.secondary = values.slice(1)
  } else if (lane === 'force') {
    next.forces = values
  } else if (lane === 'morphology') {
    const form = values.find((value) => ['sphere', 'bolt', 'beam', 'lance', 'wall', 'field', 'glyph', 'chain', 'anchor'].includes(value))
    const transform = values.find((value) => ['none', 'expand', 'compress', 'phase_shift', 'transmute', 'fracture'].includes(value))
    if (form) next.morphology.form = form
    if (transform) next.morphology.transform = transform
  } else if (lane === 'targeting') {
    const vector = values.find((value) => ['forward', 'radial_out', 'radial_in', 'upward', 'downward', 'anchored'].includes(value))
    if (vector) next.targeting.vector = vector
  } else if (lane === 'constraint') {
    const duration = values.find((value) => ['instant', 'sustained', 'channeled', 'persistent'].includes(value))
    if (duration) next.constraints.duration = duration
  } else if (lane === 'execution') {
    const mode = values.find((value) => ['launch', 'maintain', 'pulse', 'bind', 'dispel'].includes(value))
    if (mode) next.execution.mode = mode
  }
  return next
}

export const useSpellStore = create<SpellStore>((set, get) => ({
  mode: 'valic',
  modeText: defaultTextByMode,
  intent: structuredClone(defaultIntent),
  result: null,
  compileWarnings: getSpecReconciliationWarnings(),
  selectedTick: 0,
  isPlaying: false,
  activeHoverToken: null,
  ringDraft: {
    domain: ['ign'],
    force: ['mot'],
    morphology: ['lance', 'none'],
    targeting: ['forward'],
    constraint: ['instant'],
    execution: ['launch'],
  },
  setMode: (mode) => set({ mode }),
  setModeText: (mode, value) =>
    set((state) => ({
      modeText: { ...state.modeText, [mode]: value },
    })),
  compileFromMode: async () => {
    const state = get()
    const text = state.modeText[state.mode]
    const parsedIntent = parseByMode(state.mode, text)
    const layer = inputLayerForMode(state.mode)
    const result = await compileSpell(layer, text, parsedIntent)
    set({
      result,
      intent: result.intent,
      compileWarnings: result.warnings,
      ringDraft: {
        domain: result.circle.rings.domain,
        force: result.circle.rings.force,
        morphology: result.circle.rings.morphology.map((item) => item.split(':')[1] ?? item),
        targeting: [result.intent.targeting.vector],
        constraint: [result.intent.constraints.duration],
        execution: [result.intent.execution.mode],
      },
      selectedTick: 0,
    })
  },
  setIntentPatch: async (patch) => {
    const nextIntent = { ...get().intent, ...patch }
    const result = await compileSpell('canonical', 'intent_patch', nextIntent)
    set({ intent: result.intent, result, compileWarnings: result.warnings })
  },
  addTokenToLane: async (lane, token) => {
    const state = get()
    const current = state.ringDraft[lane]
    const nextValues = Array.from(new Set([...current, token]))
    const nextIntent = laneToIntentMutator(state.intent, lane, nextValues)
    const result = await compileSpell('canonical', `${lane}:${nextValues.join(',')}`, nextIntent)
    set((existing) => ({
      result,
      intent: result.intent,
      ringDraft: { ...existing.ringDraft, [lane]: nextValues },
      compileWarnings: result.warnings,
    }))
  },
  removeTokenFromLane: async (lane, token) => {
    const state = get()
    const nextValues = state.ringDraft[lane].filter((entry) => entry !== token)
    if (nextValues.length === 0) return
    const nextIntent = laneToIntentMutator(state.intent, lane, nextValues)
    const result = await compileSpell('canonical', `${lane}:${nextValues.join(',')}`, nextIntent)
    set((existing) => ({
      result,
      intent: result.intent,
      ringDraft: { ...existing.ringDraft, [lane]: nextValues },
      compileWarnings: result.warnings,
    }))
  },
  setSelectedTick: (selectedTick) => set({ selectedTick }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setActiveHoverToken: (activeHoverToken) => set({ activeHoverToken }),
  importSpec: async (payload) => {
    const parsed = JSON.parse(payload) as { intent?: IntentIR }
    const intent = parsed.intent ?? defaultIntent
    const result = await compileSpell('canonical', payload, intent)
    set({
      result,
      intent: result.intent,
      compileWarnings: result.warnings,
      mode: 'raw_json',
      modeText: { ...get().modeText, raw_json: payload },
      ringDraft: {
        domain: result.circle.rings.domain,
        force: result.circle.rings.force,
        morphology: result.circle.rings.morphology.map((item) => item.split(':')[1] ?? item),
        targeting: [result.intent.targeting.vector],
        constraint: [result.intent.constraints.duration],
        execution: [result.intent.execution.mode],
      },
    })
  },
  hydrateFromIntent: async (intent) => {
    const result = await compileSpell('canonical', 'hydrated_intent', intent)
    set({
      intent: result.intent,
      result,
      compileWarnings: result.warnings,
    })
  },
}))

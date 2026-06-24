import type { IntentIR } from '../types'

export const defaultIntent: IntentIR = {
  core_intent: 'manifest',
  domains: { primary: 'ign' },
  forces: ['mot'],
  operations: ['ar', 'ir'],
  morphology: { form: 'bolt', transform: 'none', profile: 'turbulent' },
  targeting: { source: 'self', target_class: 'single_entity', vector: 'forward', scope: 'line' },
  constraints: { duration: 'instant', stability: 'balanced', containment: 'bounded', safety_limit: 0.65 },
  execution: { trigger: 'spoken_seal', mode: 'launch', closure_sigil: 'fer' },
}

export function cloneDefaultIntent(): IntentIR {
  return structuredClone(defaultIntent)
}

export function parseCsvLike(value: string): string[] {
  return value
    .split(/[,\s]+/)
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean)
}

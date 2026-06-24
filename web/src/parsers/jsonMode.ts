import type { IntentIR, SpellSpec } from '../types'
import { cloneDefaultIntent } from './base'

function isIntentShape(data: unknown): data is IntentIR {
  if (!data || typeof data !== 'object') return false
  const maybe = data as Partial<IntentIR>
  return Boolean(maybe.domains && maybe.forces && maybe.morphology && maybe.targeting && maybe.constraints && maybe.execution)
}

export function parseJsonMode(input: string): IntentIR {
  const parsed = JSON.parse(input) as unknown
  if (isIntentShape(parsed)) return parsed
  if (parsed && typeof parsed === 'object') {
    const asSpec = parsed as Partial<SpellSpec>
    if (asSpec.intent && isIntentShape(asSpec.intent)) return asSpec.intent
  }
  const fallback = cloneDefaultIntent()
  return fallback
}

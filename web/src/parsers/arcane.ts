import type { IntentIR } from '../types'
import { cloneDefaultIntent, parseCsvLike } from './base'

function normalizeValue(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, '_')
}

export function parseArcane(input: string): IntentIR {
  const intent = cloneDefaultIntent()
  const parts = input.split(/[;\n]+/).map((entry) => entry.trim()).filter(Boolean)
  for (const part of parts) {
    const [rawKey, ...rest] = part.split(':')
    if (!rawKey || rest.length === 0) continue
    const key = rawKey.trim().toUpperCase()
    const value = rest.join(':').trim()
    const nValue = normalizeValue(value)
    switch (key) {
      case 'DOMAIN':
      case 'ELEMENT':
        intent.domains.primary = nValue
        break
      case 'FORCE':
      case 'FORCES':
        intent.forces = parseCsvLike(nValue)
        break
      case 'FORM':
        intent.morphology.form = nValue
        break
      case 'TRANSFORM':
        intent.morphology.transform = nValue
        break
      case 'SOURCE':
        intent.targeting.source = nValue
        break
      case 'TARGET':
      case 'TARGET_CLASS':
        intent.targeting.target_class = nValue
        break
      case 'VECTOR':
        intent.targeting.vector = nValue
        break
      case 'SCOPE':
        intent.targeting.scope = nValue
        break
      case 'DURATION':
        intent.constraints.duration = nValue
        break
      case 'STABILITY':
        intent.constraints.stability = nValue
        break
      case 'CONTAINMENT':
        intent.constraints.containment = nValue
        break
      case 'EXECUTION':
      case 'MODE':
        intent.execution.mode = nValue
        break
      case 'TRIGGER':
        intent.execution.trigger = nValue
        break
      case 'SEAL':
        intent.execution.closure_sigil = nValue
        break
      default:
        break
    }
  }
  return intent
}

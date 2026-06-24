import type { IntentIR } from '../types'
import { cloneDefaultIntent, parseCsvLike } from './base'

function parseArgs(payload: string): Record<string, string> {
  const raw = payload.trim().replace(/^spell\s*\(/i, '').replace(/\)\s*$/, '')
  const entries = raw
    .split(/,(?=(?:[^'"]|'[^']*'|"[^"]*")*$)/)
    .map((token) => token.trim())
    .filter(Boolean)

  const out: Record<string, string> = {}
  for (const entry of entries) {
    const [key, ...rest] = entry.split('=')
    if (!key || rest.length === 0) continue
    out[key.trim()] = rest.join('=').trim()
  }
  return out
}

function cleanValue(value: string): string {
  return value.replace(/^['"]|['"]$/g, '').trim().toLowerCase().replace(/\s+/g, '_')
}

export function parsePythonDsl(input: string): IntentIR {
  const intent = cloneDefaultIntent()
  const args = parseArgs(input)

  if (args.element) intent.domains.primary = cleanValue(args.element)
  if (args.domain) intent.domains.primary = cleanValue(args.domain)
  if (args.form) intent.morphology.form = cleanValue(args.form)
  if (args.transform) intent.morphology.transform = cleanValue(args.transform)
  if (args.vector) intent.targeting.vector = cleanValue(args.vector)
  if (args.duration) intent.constraints.duration = cleanValue(args.duration)
  if (args.mode) intent.execution.mode = cleanValue(args.mode)
  if (args.target) intent.targeting.target_class = cleanValue(args.target)

  if (args.forces) {
    const cleaned = args.forces.replace(/[\[\]'"]/g, '')
    intent.forces = parseCsvLike(cleaned)
  }
  if (args.secondary) {
    const cleaned = args.secondary.replace(/[\[\]'"]/g, '')
    intent.domains.secondary = parseCsvLike(cleaned)
  }
  return intent
}

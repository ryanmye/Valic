import type { IntentIR } from '../types'
import { cloneDefaultIntent } from './base'

const rootMap: Record<string, string> = {
  ign: 'ign',
  aqu: 'aqu',
  terr: 'terr',
  vent: 'vent',
  aeth: 'aeth',
  lux: 'lux',
  umbr: 'umbr',
  mot: 'mot',
  grav: 'grav',
  temp: 'temp',
  spat: 'spat',
  son: 'son',
  nexus: 'nexus',
  sig: 'sig',
  aesh: 'ign',
  nhal: 'aqu',
  tor: 'terr',
  vael: 'vent',
  eon: 'aeth',
  elyr: 'lux',
  umbraeth: 'umbr',
}

const suffixMap: Record<string, string> = {
  ar: 'ar',
  or: 'or',
  ir: 'ir',
  el: 'el',
  un: 'un',
  eth: 'eth',
  ath: 'ath',
  is: 'is',
}

export function parseValic(input: string): IntentIR {
  const intent = cloneDefaultIntent()
  const words = input
    .replace(/[.,]/g, ' ')
    .split(/\s+/)
    .map((word) => word.trim().toLowerCase())
    .filter(Boolean)

  for (const word of words) {
    for (const [suffix, op] of Object.entries(suffixMap)) {
      if (word.endsWith(suffix) && word.length > suffix.length) {
        const root = word.slice(0, -suffix.length)
        const token = rootMap[root]
        if (!token) continue
        if (['ign', 'aqu', 'terr', 'vent', 'aeth', 'lux', 'umbr'].includes(token)) {
          intent.domains.primary = token
        } else {
          intent.forces = Array.from(new Set([...intent.forces, token]))
        }
        intent.operations = Array.from(new Set([...(intent.operations ?? []), op]))
      }
    }
    if (word === 'fer') {
      intent.execution.closure_sigil = 'fer'
    }
    if (word === 'formor' || word === 'lance') {
      intent.morphology.form = 'lance'
    }
    if (word === 'hostem' || word === 'ad') {
      intent.targeting.target_class = 'single_entity'
    }
  }

  return intent
}

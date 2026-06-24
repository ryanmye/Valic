import type { IntentIR } from '../types'
import { cloneDefaultIntent } from './base'

const domainHints = ['ign', 'aqu', 'terr', 'vent', 'aeth', 'lux', 'umbr']
const forceHints = ['mot', 'grav', 'temp', 'spat', 'son', 'nexus', 'sig']

export function parseNatural(input: string): IntentIR {
  const intent = cloneDefaultIntent()
  const text = input.toLowerCase()

  for (const domain of domainHints) {
    if (text.includes(domain) || (domain === 'ign' && text.includes('fire')) || (domain === 'aqu' && text.includes('water'))) {
      intent.domains.primary = domain
      break
    }
  }
  const selectedForces = forceHints.filter((force) => text.includes(force))
  if (selectedForces.length > 0) intent.forces = selectedForces

  if (text.includes('beam')) intent.morphology.form = 'beam'
  if (text.includes('lance')) intent.morphology.form = 'lance'
  if (text.includes('sphere') || text.includes('field')) intent.morphology.form = 'sphere'
  if (text.includes('expand')) intent.morphology.transform = 'expand'
  if (text.includes('forward')) intent.targeting.vector = 'forward'
  if (text.includes('area')) intent.targeting.target_class = 'area'
  if (text.includes('sustain')) intent.constraints.duration = 'sustained'
  if (text.includes('seal')) intent.execution.trigger = 'spoken_seal'
  if (text.includes('maintain')) intent.execution.mode = 'maintain'
  if (text.includes('bind')) intent.execution.mode = 'bind'

  return intent
}

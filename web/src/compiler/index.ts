import { lexiconResource, validateSpell } from '../data/resources'
import type { CircleIR, CompileResult, InputLayer, IntentIR, SpellSpec } from '../types'
import { shortSha256 } from '../utils/hash'
import { buildRenderIR } from './layout'

const defaultLayout = {
  ring_count: 6,
  angular_slots: 72,
  seed: 0,
}

function uniqSorted(values: string[]): string[] {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b))
}

function recipeExpand(intent: IntentIR): { intent: IntentIR; defaults: string[]; warnings: string[] } {
  const next = structuredClone(intent)
  const defaults: string[] = []
  const warnings: string[] = []
  const recipeName = next.domains.derived_phenomenon
  if (recipeName) {
    const recipe = lexiconResource.derived_phenomena[recipeName]
    if (recipe) {
      const baseDomains = new Set([next.domains.primary, ...(next.domains.secondary ?? []), ...recipe.domains])
      const baseForces = new Set([...next.forces, ...recipe.forces.filter((token) => token !== 'ath')])
      next.domains.primary = Array.from(baseDomains)[0] ?? next.domains.primary
      next.domains.secondary = Array.from(baseDomains).slice(1)
      next.forces = Array.from(baseForces)
      if (!next.morphology.profile) {
        next.morphology.profile = recipe.morphology_profile
        defaults.push(`morphology.profile=${recipe.morphology_profile}`)
      }
      if (recipe.forces.includes('ath')) {
        warnings.push("Recipe warning: 'metal' includes 'ath' in forces; treated as operation.")
        next.operations = uniqSorted([...(next.operations ?? []), 'ath'])
      }
    }
  }
  const trueNames = next.domains.true_name_overrides ?? []
  for (const trueName of trueNames) {
    const found = lexiconResource.true_names[trueName]
    if (!found) continue
    next.domains.primary = found.domain
    if (!next.morphology.profile) {
      next.morphology.profile = found.defaults.profile
      defaults.push(`morphology.profile=${found.defaults.profile}`)
    }
  }
  return { intent: next, defaults, warnings }
}

function applyDefaults(intent: IntentIR): { intent: IntentIR; defaults: string[] } {
  const next = structuredClone(intent)
  const defaults: string[] = []
  if (!next.morphology.profile) {
    next.morphology.profile = 'turbulent'
    defaults.push('morphology.profile=turbulent')
  }
  if (next.constraints.safety_limit === undefined) {
    next.constraints.safety_limit = 0.65
    defaults.push('constraints.safety_limit=0.65')
  }
  if (!next.operations || next.operations.length === 0) {
    next.operations = ['ar']
    defaults.push('operations=[ar]')
  }
  next.forces = uniqSorted(next.forces)
  next.domains.secondary = uniqSorted(next.domains.secondary ?? [])
  next.operations = uniqSorted(next.operations ?? [])
  return { intent: next, defaults }
}

function buildEquivalenceClass(intent: IntentIR): string {
  const domainGroup = uniqSorted([intent.domains.primary, ...(intent.domains.secondary ?? []), ...(intent.domains.derived_phenomenon ? intent.forces : [])]).join('+')
  const forceGroup = uniqSorted(intent.forces).join('+')
  return [
    intent.core_intent,
    domainGroup,
    forceGroup,
    intent.morphology.form,
    intent.targeting.vector,
    intent.constraints.duration,
    intent.execution.mode,
  ].join(':')
}

function buildCircleIR(canonicalId: string, eqClass: string, intent: IntentIR, defaults: string[]): CircleIR {
  return {
    canonical_id: canonicalId,
    equivalence_class: eqClass,
    defaults_applied: defaults,
    rings: {
      domain: uniqSorted([intent.domains.primary, ...(intent.domains.secondary ?? [])]),
      force: uniqSorted(intent.forces),
      morphology: uniqSorted([`form:${intent.morphology.form}`, `transform:${intent.morphology.transform}`, `profile:${intent.morphology.profile ?? 'turbulent'}`]),
      targeting: uniqSorted([
        `source:${intent.targeting.source}`,
        `target:${intent.targeting.target_class}`,
        `vector:${intent.targeting.vector}`,
        `scope:${intent.targeting.scope}`,
      ]),
      constraint: uniqSorted([
        `duration:${intent.constraints.duration}`,
        `stability:${intent.constraints.stability}`,
        `containment:${intent.constraints.containment}`,
      ]),
      execution: uniqSorted([
        `trigger:${intent.execution.trigger}`,
        `mode:${intent.execution.mode}`,
        `seal:${intent.execution.closure_sigil}`,
      ]),
    },
  }
}

function buildSpellSpec(inputLayer: InputLayer, notation: string, intent: IntentIR, circle: CircleIR): SpellSpec {
  return {
    version: '1.0.0',
    input: {
      layer: inputLayer,
      notation,
    },
    intent,
    compile: {
      canonical_id: circle.canonical_id,
      normalization: {
        defaults_applied: circle.defaults_applied,
        sorted_keys: true,
        equivalence_class: circle.equivalence_class,
      },
      layout: defaultLayout,
    },
  }
}

export async function compileSpell(inputLayer: InputLayer, notation: string, incomingIntent: IntentIR): Promise<CompileResult> {
  const recipeExpanded = recipeExpand(incomingIntent)
  const withDefaults = applyDefaults(recipeExpanded.intent)
  const defaults = uniqSorted([...recipeExpanded.defaults, ...withDefaults.defaults])
  const eqClass = buildEquivalenceClass(withDefaults.intent)
  const canonicalId = await shortSha256(`${eqClass}1.0.0`)
  const circle = buildCircleIR(canonicalId, eqClass, withDefaults.intent, defaults)
  const spec = buildSpellSpec(inputLayer, notation, withDefaults.intent, circle)
  const validationErrors = validateSpell(spec)
  const render = buildRenderIR(circle)
  return {
    spec,
    intent: withDefaults.intent,
    circle,
    render,
    warnings: [...recipeExpanded.warnings, ...validationErrors],
  }
}

export function similarityScore(a: CircleIR, b: CircleIR): number {
  const ringsA = Object.values(a.rings).flat()
  const ringsB = Object.values(b.rings).flat()
  const setA = new Set(ringsA)
  const setB = new Set(ringsB)
  const intersection = Array.from(setA).filter((item) => setB.has(item)).length
  const union = new Set([...ringsA, ...ringsB]).size
  if (union === 0) return 1
  return Number((intersection / union).toFixed(3))
}

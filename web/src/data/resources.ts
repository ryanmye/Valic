import Ajv2020 from 'ajv/dist/2020'
import examplesJson from '../../../examples/spells.json'
import lexiconJson from '../../../spec/lexicon.json'
import schemaJson from '../../../spec/spell.schema.json'
import type { LexiconResource, SpellSpec, TokenCatalog } from '../types'

const ajv = new Ajv2020({ allErrors: true, strict: false })
const validate = ajv.compile<SpellSpec>(schemaJson)

export const schemaResource = schemaJson
export const lexiconResource = lexiconJson as LexiconResource
export const examplesResource = examplesJson

export const tokenCatalog: TokenCatalog = {
  domains: (schemaJson.$defs?.domainToken?.enum as string[]) ?? [],
  forces: (schemaJson.$defs?.forceToken?.enum as string[]) ?? [],
  operations: (schemaJson.$defs?.operationToken?.enum as string[]) ?? [],
  forms: (schemaJson.properties.intent.properties.morphology.properties.form.enum as string[]) ?? [],
  transforms: (schemaJson.properties.intent.properties.morphology.properties.transform.enum as string[]) ?? [],
  sources: (schemaJson.properties.intent.properties.targeting.properties.source.enum as string[]) ?? [],
  targetClasses: (schemaJson.properties.intent.properties.targeting.properties.target_class.enum as string[]) ?? [],
  vectors: (schemaJson.properties.intent.properties.targeting.properties.vector.enum as string[]) ?? [],
  scopes: (schemaJson.properties.intent.properties.targeting.properties.scope.enum as string[]) ?? [],
  durations: (schemaJson.properties.intent.properties.constraints.properties.duration.enum as string[]) ?? [],
  stabilities: (schemaJson.properties.intent.properties.constraints.properties.stability.enum as string[]) ?? [],
  containments: (schemaJson.properties.intent.properties.constraints.properties.containment.enum as string[]) ?? [],
  triggers: (schemaJson.properties.intent.properties.execution.properties.trigger.enum as string[]) ?? [],
  modes: (schemaJson.properties.intent.properties.execution.properties.mode.enum as string[]) ?? [],
}

export function validateSpell(spec: SpellSpec): string[] {
  const ok = validate(spec)
  if (ok) return []
  return (validate.errors ?? []).map((err) => {
    const location = err.instancePath || '/'
    return `${location} ${err.message ?? 'invalid value'}`
  })
}

export function getSpecReconciliationWarnings(): string[] {
  const warnings: string[] = []
  if ((lexiconResource.ring_architecture?.length ?? 0) !== 7) {
    warnings.push('Unexpected ring architecture length in lexicon.')
  }
  const metalForces = lexiconResource.derived_phenomena?.metal?.forces ?? []
  if (metalForces.includes('ath')) {
    warnings.push("Lexicon note: derived_phenomena.metal includes 'ath' which is an operation token.")
  }
  const arcaneForms = schemaJson.properties.intent.properties.morphology.properties.form.enum as string[]
  if (!arcaneForms.includes('glyph')) {
    warnings.push("Schema note: morphology.form enum is missing expected 'glyph'.")
  }
  return warnings
}

import examplesJson from '../../../examples/spells.json'
import { describe, expect, it } from 'vitest'
import { compileSpell, similarityScore } from './index'
import { parseByMode } from '../parsers'
import type { InputLayer } from '../types'

function modeFromLayer(layer: InputLayer): 'valic' | 'arcane' | 'raw_json' {
  if (layer === 'valic') return 'valic'
  if (layer === 'arcane') return 'arcane'
  return 'raw_json'
}

describe('compiler determinism/equivalence/similarity', () => {
  it('produces same canonical id for same valic input across runs', async () => {
    const notation = 'Ignar Motir Formor Ad hostem Fer'
    const ids = new Set<string>()
    for (let idx = 0; idx < 5; idx += 1) {
      const intent = parseByMode('valic', notation)
      const result = await compileSpell('valic', notation, intent)
      ids.add(result.circle.canonical_id)
    }
    expect(ids.size).toBe(1)
  })

  it('converges equivalent language layers to one canonical id', async () => {
    const caseIds = ['fire_lance_valic', 'fire_lance_arcane_equivalent', 'fire_lance_true_name_equivalent']
    const ids = new Set<string>()
    for (const id of caseIds) {
      const item = examplesJson.cases.find((entry) => entry.id === id)
      expect(item).toBeTruthy()
      const mode = item?.input.layer === 'true_name' ? 'valic' : modeFromLayer(item?.input.layer as InputLayer)
      const intent = parseByMode(mode, item?.input.notation ?? '')
      const result = await compileSpell(item?.input.layer as InputLayer, item?.input.notation ?? '', intent)
      ids.add(result.circle.canonical_id)
    }
    expect(ids.size).toBe(1)
  })

  it('keeps near variants more similar than distant variants', async () => {
    const lanceIntent = parseByMode('valic', 'Ignar Motir Formor Ad hostem Fer')
    const boltIntent = parseByMode('raw_json', '{"core_intent":"manifest","domains":{"primary":"ign"},"forces":["mot"],"morphology":{"form":"bolt","transform":"none"},"targeting":{"source":"self","target_class":"single_entity","vector":"forward","scope":"line"},"constraints":{"duration":"instant","stability":"balanced","containment":"bounded"},"execution":{"trigger":"spoken_seal","mode":"launch","closure_sigil":"fer"}}')
    const iceIntent = parseByMode('raw_json', '{"core_intent":"manifest","domains":{"primary":"aqu","derived_phenomenon":"ice"},"forces":["temp","sig"],"morphology":{"form":"sphere","transform":"expand","profile":"crystalline"},"targeting":{"source":"ambient","target_class":"area","vector":"radial_out","scope":"sphere"},"constraints":{"duration":"sustained","stability":"hardened","containment":"sealed"},"execution":{"trigger":"gesture_seal","mode":"maintain","closure_sigil":"thal"}}')

    const lance = await compileSpell('valic', 'Ignar Motir Formor Ad hostem Fer', lanceIntent)
    const bolt = await compileSpell('canonical', 'bolt', boltIntent)
    const ice = await compileSpell('canonical', 'ice', iceIntent)

    const closeScore = similarityScore(lance.circle, bolt.circle)
    const farScore = similarityScore(lance.circle, ice.circle)

    expect(closeScore).toBeGreaterThan(farScore)
  })
})

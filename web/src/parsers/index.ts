import type { InputLayer, IntentIR } from '../types'
import { parseArcane } from './arcane'
import { parseJsonMode } from './jsonMode'
import { parseNatural } from './natural'
import { parsePythonDsl } from './pythonDsl'
import { parseValic } from './valic'

export type TextMode = 'valic' | 'arcane' | 'python_dsl' | 'raw_json' | 'natural'

export function parseByMode(mode: TextMode, text: string): IntentIR {
  switch (mode) {
    case 'valic':
      return parseValic(text)
    case 'arcane':
      return parseArcane(text)
    case 'python_dsl':
      return parsePythonDsl(text)
    case 'raw_json':
      return parseJsonMode(text)
    case 'natural':
      return parseNatural(text)
    default:
      return parseValic(text)
  }
}

export function inputLayerForMode(mode: TextMode): InputLayer {
  switch (mode) {
    case 'raw_json':
      return 'canonical'
    case 'arcane':
      return 'arcane'
    case 'valic':
      return 'valic'
    case 'python_dsl':
    case 'natural':
      return 'canonical'
    default:
      return 'canonical'
  }
}

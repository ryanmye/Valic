import { useState } from 'react'
import type { TextMode } from '../parsers'
import { useSpellStore } from '../store/useSpellStore'

const modes: Array<{ id: TextMode; label: string }> = [
  { id: 'valic', label: 'Valic' },
  { id: 'arcane', label: 'Arcane Syntax' },
  { id: 'python_dsl', label: 'Python-like DSL' },
  { id: 'raw_json', label: 'Raw JSON' },
  { id: 'natural', label: 'Natural Language' },
]

export function TextModes() {
  const mode = useSpellStore((state) => state.mode)
  const modeText = useSpellStore((state) => state.modeText)
  const setMode = useSpellStore((state) => state.setMode)
  const setModeText = useSpellStore((state) => state.setModeText)
  const compileFromMode = useSpellStore((state) => state.compileFromMode)
  const [error, setError] = useState<string | null>(null)

  const onCompile = async () => {
    try {
      setError(null)
      await compileFromMode()
    } catch (compileError) {
      const message = compileError instanceof Error ? compileError.message : 'Unable to compile input mode.'
      setError(message)
    }
  }

  return (
    <section className="panel">
      <h3>Command Modes</h3>
      <div className="mode-tabs">
        {modes.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={entry.id === mode ? 'active' : ''}
            onClick={() => setMode(entry.id)}
          >
            {entry.label}
          </button>
        ))}
      </div>
      <textarea
        value={modeText[mode]}
        onChange={(event) => setModeText(mode, event.target.value)}
        rows={8}
        className="code-input"
      />
      <div className="row">
        <button type="button" onClick={onCompile}>
          Compile Mode Input
        </button>
      </div>
      {error ? <p className="error">{error}</p> : null}
    </section>
  )
}

import { useRef, useState } from 'react'
import { examplesResource } from '../data/resources'
import { useSpellStore } from '../store/useSpellStore'
import { exportJson, exportPng, exportSvg } from '../utils/exporters'

export function Controls() {
  const result = useSpellStore((state) => state.result)
  const selectedTick = useSpellStore((state) => state.selectedTick)
  const setSelectedTick = useSpellStore((state) => state.setSelectedTick)
  const isPlaying = useSpellStore((state) => state.isPlaying)
  const setIsPlaying = useSpellStore((state) => state.setIsPlaying)
  const importSpec = useSpellStore((state) => state.importSpec)
  const compileWarnings = useSpellStore((state) => state.compileWarnings)
  const modeText = useSpellStore((state) => state.modeText)
  const setMode = useSpellStore((state) => state.setMode)
  const setModeText = useSpellStore((state) => state.setModeText)
  const compileFromMode = useSpellStore((state) => state.compileFromMode)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const maxTick = Math.max(0, (result?.render.animation_steps.length ?? 1) - 1)
  const phase = result?.render.animation_steps[Math.min(selectedTick, maxTick)]?.phase ?? 'n/a'
  const stateAfter = result?.render.animation_steps[Math.min(selectedTick, maxTick)]?.state_after ?? 'n/a'

  const onLoadExample = async (exampleId: string) => {
    const item = examplesResource.cases.find((entry) => entry.id === exampleId)
    if (!item) return
    setMode('raw_json')
    const text = typeof item.input.notation === 'string' ? item.input.notation : JSON.stringify(item.input.notation)
    setModeText('raw_json', text)
    await compileFromMode()
  }

  const onImportFile = async (file: File) => {
    const text = await file.text()
    try {
      await importSpec(text)
      setError(null)
    } catch (importError) {
      const message = importError instanceof Error ? importError.message : 'Failed to import JSON.'
      setError(message)
    }
  }

  const onAutoPlay = () => {
    if (!result) return
    if (isPlaying) {
      setIsPlaying(false)
      return
    }
    setIsPlaying(true)
    let tick = selectedTick
    const timer = window.setInterval(() => {
      tick += 1
      if (tick > maxTick) {
        window.clearInterval(timer)
        setIsPlaying(false)
        return
      }
      setSelectedTick(tick)
    }, 700)
  }

  return (
    <section className="panel">
      <h3>Playback + Import/Export</h3>
      <div className="row">
        <label htmlFor="tick">Phase Tick</label>
        <input id="tick" type="range" min={0} max={maxTick} value={Math.min(selectedTick, maxTick)} onChange={(event) => setSelectedTick(Number(event.target.value))} />
      </div>
      <p className="hint">
        Phase: <strong>{phase}</strong> | State: <strong>{stateAfter}</strong>
      </p>
      <div className="row">
        <button type="button" onClick={onAutoPlay}>
          {isPlaying ? 'Stop' : 'Auto Play'}
        </button>
      </div>
      <div className="row">
        <button type="button" onClick={() => result && exportJson('magic-circle.spell.json', result.spec)} disabled={!result}>
          Export JSON
        </button>
        <button
          type="button"
          onClick={() => {
            const svg = document.getElementById('magic-circle-svg')
            if (svg instanceof SVGSVGElement) exportSvg('magic-circle.svg', svg)
          }}
          disabled={!result}
        >
          Export SVG
        </button>
        <button
          type="button"
          onClick={async () => {
            const svg = document.getElementById('magic-circle-svg')
            if (svg instanceof SVGSVGElement) await exportPng('magic-circle.png', svg)
          }}
          disabled={!result}
        >
          Export PNG
        </button>
      </div>
      <div className="row">
        <button type="button" onClick={() => fileInputRef.current?.click()}>
          Import JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          style={{ display: 'none' }}
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void onImportFile(file)
          }}
        />
      </div>
      <label htmlFor="preset">Preset Examples</label>
      <select id="preset" defaultValue="" onChange={(event) => void onLoadExample(event.target.value)}>
        <option value="" disabled>
          Select preset
        </option>
        {examplesResource.cases.map((entry) => (
          <option key={entry.id} value={entry.id}>
            {entry.id}
          </option>
        ))}
      </select>
      {compileWarnings.length > 0 ? (
        <div className="warnings">
          <strong>Compiler Notes</strong>
          <ul>
            {compileWarnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {error ? <p className="error">{error}</p> : null}
      <details>
        <summary>Current mode snippets</summary>
        <pre>{JSON.stringify(modeText, null, 2)}</pre>
      </details>
    </section>
  )
}

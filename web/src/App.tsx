import './App.css'
import { useEffect } from 'react'
import { useSpellStore } from './store/useSpellStore'
import { CircleRenderer } from './ui/CircleRenderer'
import { Controls } from './ui/Controls'
import { DragDropBuilder } from './ui/DragDropBuilder'
import { InspectorPanel } from './ui/InspectorPanel'
import { TextModes } from './ui/TextModes'

function App() {
  const compileFromMode = useSpellStore((state) => state.compileFromMode)

  useEffect(() => {
    void compileFromMode()
  }, [compileFromMode])

  return (
    <main className="layout">
      <header className="topbar">
        <h1>Valic Magic Circle Visualizer</h1>
        <p>Drag-and-drop commands, typed spell modes, deterministic SVG output.</p>
      </header>
      <section className="columns">
        <div className="left">
          <TextModes />
          <DragDropBuilder />
          <Controls />
        </div>
        <div className="middle">
          <CircleRenderer />
        </div>
      </section>
      <InspectorPanel />
    </main>
  )
}

export default App

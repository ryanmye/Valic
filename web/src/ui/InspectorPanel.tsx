import { useSpellStore } from '../store/useSpellStore'

export function InspectorPanel() {
  const result = useSpellStore((state) => state.result)
  const activeHoverToken = useSpellStore((state) => state.activeHoverToken)

  return (
    <section className="panel inspector">
      <h3>Inspector</h3>
      {activeHoverToken ? <p className="hint">Hover token: {activeHoverToken}</p> : null}
      {!result ? <p>Compile a spell to inspect IntentIR / CircleIR / RenderIR.</p> : null}
      {result ? (
        <div className="three-up">
          <div>
            <h4>IntentIR</h4>
            <pre>{JSON.stringify(result.intent, null, 2)}</pre>
          </div>
          <div>
            <h4>CircleIR</h4>
            <pre>{JSON.stringify(result.circle, null, 2)}</pre>
          </div>
          <div>
            <h4>RenderIR</h4>
            <pre>{JSON.stringify(result.render, null, 2)}</pre>
          </div>
        </div>
      ) : null}
    </section>
  )
}

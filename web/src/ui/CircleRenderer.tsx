import { useMemo } from 'react'
import { useSpellStore } from '../store/useSpellStore'

function point(cx: number, cy: number, radius: number, angle: number) {
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  }
}

function arcPath(cx: number, cy: number, radius: number, start: number, end: number): string {
  const p1 = point(cx, cy, radius, start)
  const p2 = point(cx, cy, radius, end)
  const largeArc = end - start > Math.PI ? 1 : 0
  return `M ${p1.x} ${p1.y} A ${radius} ${radius} 0 ${largeArc} 1 ${p2.x} ${p2.y}`
}

export function CircleRenderer() {
  const result = useSpellStore((state) => state.result)
  const selectedTick = useSpellStore((state) => state.selectedTick)
  const setActiveHoverToken = useSpellStore((state) => state.setActiveHoverToken)
  const visibleTokens = useMemo(() => {
    if (!result) return new Set<string>()
    const maxTick = Math.max(0, Math.min(selectedTick, result.render.animation_steps.length - 1))
    const tokens = result.render.animation_steps
      .filter((step) => step.tick <= maxTick)
      .flatMap((step) => step.visibleTokens)
    return new Set(tokens)
  }, [result, selectedTick])

  if (!result) {
    return (
      <section className="panel center-panel">
        <h3>SVG Visualizer</h3>
        <p>Compile any mode input to render a circle.</p>
      </section>
    )
  }

  const { frame, rings, segments, bridges, glyphs } = result.render
  return (
    <section className="panel center-panel">
      <h3>SVG Visualizer</h3>
      <svg id="magic-circle-svg" viewBox={`0 0 ${frame.width} ${frame.height}`} className="circle-svg">
        <circle cx={frame.cx} cy={frame.cy} r={96} fill="none" stroke="#7e68d5" strokeWidth={2} />
        {rings.map((ring) => (
          <circle key={ring.index} cx={frame.cx} cy={frame.cy} r={ring.radius} fill="none" stroke="#30224d" strokeWidth={ring.thickness} />
        ))}
        {segments.map((segment) => {
          const token = segment.token.includes(':') ? segment.token : segment.token
          const visible = visibleTokens.size === 0 || visibleTokens.has(token) || visibleTokens.has(token.split(':').at(-1) ?? token)
          if (!visible) return null
          const ring = rings[segment.ringIndex - 1]
          return (
            <path
              key={segment.id}
              d={arcPath(frame.cx, frame.cy, ring.radius, segment.startAngle, segment.endAngle)}
              stroke={segment.color}
              strokeWidth={ring.thickness - 2}
              fill="none"
              onMouseEnter={() => setActiveHoverToken(segment.token)}
              onMouseLeave={() => setActiveHoverToken(null)}
            />
          )
        })}
        {bridges.map((bridge) => {
          const r = rings[Math.max(0, bridge.ringIndex - 1)].radius
          const p1 = point(frame.cx, frame.cy, r - 24, bridge.angle)
          const p2 = point(frame.cx, frame.cy, r + 24, bridge.angle + 0.1)
          return <line key={bridge.id} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#9ea6ff" strokeWidth={2} />
        })}
        {glyphs.map((glyph) => (
          <text key={glyph.id} x={glyph.x} y={glyph.y} fill="#faf7ff" fontSize={14} textAnchor="middle" dominantBaseline="middle">
            {glyph.token.split(':').at(-1)?.slice(0, 3)}
          </text>
        ))}
      </svg>
      <p className="hint">Hover arcs to inspect tokens. Playback controls are in the left panel.</p>
    </section>
  )
}

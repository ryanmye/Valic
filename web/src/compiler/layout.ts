import type { CircleIR, RenderIR } from '../types'
import { hashToPositiveInt } from '../utils/hash'

const ringNames: Array<keyof CircleIR['rings']> = ['domain', 'force', 'morphology', 'targeting', 'constraint', 'execution']
const domainColors: Record<string, string> = {
  ign: '#ff6b4a',
  aqu: '#4a9dff',
  terr: '#8c6b3f',
  vent: '#8ad8f0',
  aeth: '#b28cff',
  lux: '#ffe48a',
  umbr: '#7b6fa8',
}

function tokenColor(token: string): string {
  const bare = token.split(':').at(-1) ?? token
  return domainColors[bare] ?? '#c6b8ff'
}

export function buildRenderIR(circle: CircleIR): RenderIR {
  const frame = { width: 1024, height: 1024, cx: 512, cy: 512 }
  const thickness = 14
  const gap = 18
  const r0 = 96
  const slotCount = 72
  const arcSpan = (Math.PI * 2) / slotCount

  const rings = ringNames.map((_, index) => ({
    index: index + 1,
    radius: r0 + (index + 1) * (thickness + gap),
    thickness,
  }))

  const occupied = new Set<string>()
  const segments: RenderIR['segments'] = []
  const glyphs: RenderIR['glyphs'] = []
  const bridges: RenderIR['bridges'] = []

  ringNames.forEach((ringName, ringIdx) => {
    const tokens = circle.rings[ringName]
    tokens.forEach((token, tokenIdx) => {
      const seed = hashToPositiveInt(`${token}:${circle.canonical_id}:${ringName}`)
      let slotIndex = seed % slotCount
      while (occupied.has(`${ringIdx}:${slotIndex}`)) {
        slotIndex = (slotIndex + 1) % slotCount
      }
      occupied.add(`${ringIdx}:${slotIndex}`)
      const startAngle = -Math.PI / 2 + slotIndex * arcSpan
      const endAngle = startAngle + arcSpan * 0.85
      const ring = rings[ringIdx]
      segments.push({
        id: `${ringName}-${token}-${tokenIdx}`,
        ringIndex: ring.index,
        token,
        startAngle,
        endAngle,
        color: tokenColor(token),
      })
      const mid = (startAngle + endAngle) / 2
      glyphs.push({
        id: `glyph-${ringName}-${token}-${tokenIdx}`,
        kind: ringName === 'force' ? 'triangle' : ringName === 'morphology' ? 'hexagon' : 'rune',
        x: frame.cx + (ring.radius - 8) * Math.cos(mid),
        y: frame.cy + (ring.radius - 8) * Math.sin(mid),
        angle: mid,
        token,
      })
    })
  })

  const domainTokens = circle.rings.domain
  const forceTokens = circle.rings.force
  domainTokens.forEach((domain, idx) => {
    const force = forceTokens[idx % Math.max(1, forceTokens.length)]
    if (!force) return
    bridges.push({
      id: `bridge-${domain}-${force}-${idx}`,
      from: `domain:${domain}`,
      to: `force:${force}`,
      ringIndex: 2,
      angle: -Math.PI / 2 + idx * ((Math.PI * 2) / Math.max(1, domainTokens.length)),
    })
  })

  const animation_steps: RenderIR['animation_steps'] = [
    { tick: 0, phase: 'seeded', visibleTokens: ['core_intent'], state_after: 'incomplete' },
    { tick: 1, phase: 'framing', visibleTokens: [...circle.rings.domain, ...circle.rings.force], state_after: 'stable_partial' },
    { tick: 2, phase: 'binding', visibleTokens: [...circle.rings.morphology, ...circle.rings.targeting], state_after: 'stable_partial' },
    { tick: 3, phase: 'constraining', visibleTokens: [...circle.rings.constraint], state_after: 'stable_partial' },
    { tick: 4, phase: 'sealed', visibleTokens: [...circle.rings.execution], state_after: 'sealed' },
    { tick: 5, phase: 'executed', visibleTokens: [], state_after: 'executed' },
  ]

  return { frame, rings, segments, glyphs, bridges, animation_steps }
}

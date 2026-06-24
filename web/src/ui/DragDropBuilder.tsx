import { DndContext, useDraggable, useDroppable, type DragEndEvent } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { tokenCatalog } from '../data/resources'
import { useSpellStore } from '../store/useSpellStore'

const lanes = [
  { id: 'domain', label: 'Ring 1 Domain' },
  { id: 'force', label: 'Ring 2 Force' },
  { id: 'morphology', label: 'Ring 3 Morphology' },
  { id: 'targeting', label: 'Ring 4 Targeting' },
  { id: 'constraint', label: 'Ring 5 Constraint' },
  { id: 'execution', label: 'Ring 6 Execution' },
] as const

type LaneId = (typeof lanes)[number]['id']

const paletteByLane: Record<LaneId, string[]> = {
  domain: tokenCatalog.domains,
  force: tokenCatalog.forces,
  morphology: [...tokenCatalog.forms, ...tokenCatalog.transforms],
  targeting: [...tokenCatalog.vectors, ...tokenCatalog.targetClasses],
  constraint: [...tokenCatalog.durations, ...tokenCatalog.stabilities, ...tokenCatalog.containments],
  execution: [...tokenCatalog.modes, ...tokenCatalog.triggers],
}

function DraggableToken({ token, lane }: { token: string; lane: LaneId }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: `${lane}:${token}`,
    data: { token, lane },
  })
  return (
    <button
      type="button"
      ref={setNodeRef}
      className="token"
      style={{ transform: CSS.Translate.toString(transform) }}
      {...listeners}
      {...attributes}
    >
      {token}
    </button>
  )
}

function LaneDrop({ lane }: { lane: LaneId }) {
  const { setNodeRef, isOver } = useDroppable({ id: lane })
  const ringDraft = useSpellStore((state) => state.ringDraft)
  const removeTokenFromLane = useSpellStore((state) => state.removeTokenFromLane)
  return (
    <div ref={setNodeRef} className={`lane ${isOver ? 'over' : ''}`}>
      <div className="lane-title">{lanes.find((entry) => entry.id === lane)?.label}</div>
      <div className="lane-values">
        {ringDraft[lane].map((token) => (
          <button key={`${lane}-${token}`} type="button" className="token token-filled" onClick={() => void removeTokenFromLane(lane, token)}>
            {token}
          </button>
        ))}
      </div>
    </div>
  )
}

export function DragDropBuilder() {
  const addTokenToLane = useSpellStore((state) => state.addTokenToLane)

  const onDragEnd = async (event: DragEndEvent) => {
    const overId = event.over?.id
    const token = event.active.data.current?.token as string | undefined
    if (!overId || !token) return
    if (typeof overId !== 'string') return
    await addTokenToLane(overId as LaneId, token)
  }

  return (
    <section className="panel">
      <h3>Drag + Drop Builder</h3>
      <DndContext onDragEnd={(event) => void onDragEnd(event)}>
        <div className="palette">
          {lanes.map((lane) => (
            <div key={lane.id} className="palette-group">
              <strong>{lane.label}</strong>
              <div className="token-wrap">
                {paletteByLane[lane.id].map((token) => (
                  <DraggableToken key={`${lane.id}-${token}`} token={token} lane={lane.id} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="lanes">
          {lanes.map((lane) => (
            <LaneDrop key={lane.id} lane={lane.id} />
          ))}
        </div>
      </DndContext>
      <p className="hint">Drag from the palette into a lane. Click lane tokens to remove them.</p>
    </section>
  )
}

import { useStore } from '../lib/store'
import { CheckRow, Progress } from './ui'
import { L } from '../lib/lang'

const EMPTY = []

export default function Checklist({ storeKey, items, unit = L('selesai', 'done') }) {
  const [done, setDone] = useStore(storeKey, EMPTY)
  const count = items.filter((i) => done.includes(i.id)).length
  return (
    <div>
      <div className="mb-2 flex items-center gap-4">
        <Progress value={count} max={items.length} label={L('Kemajuan', 'Progress')} />
        <span className="shrink-0 text-[15px] text-muted">{count}{L(' dari ', ' of ')}{items.length} {unit}</span>
      </div>
      <ul className="gap-x-12 md:columns-2">
        {items.map((i) => (
          <CheckRow key={i.id} checked={done.includes(i.id)} onChange={() => setDone((d) => (d.includes(i.id) ? d.filter((x) => x !== i.id) : [...d, i.id]))}>{i.text}</CheckRow>
        ))}
      </ul>
    </div>
  )
}

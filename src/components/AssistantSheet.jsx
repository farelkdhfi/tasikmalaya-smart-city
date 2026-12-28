import { Maximize2, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useAssistant } from '../lib/useAssistant'
import Chat from './Chat'
import Hologram from './LazyHologram'
import { L } from '../lib/lang'

export default function AssistantSheet({ question, onClose }) {
  const bot = useAssistant()
  const asked = useRef(null)
  const { send } = bot
  useEffect(() => {
    if (!question || asked.current === question) return
    asked.current = question
    send(question)
  }, [question, send])
  return (
    <aside data-dock aria-label={L('Asisten kota', 'City assistant')} className="glass fixed inset-x-0 bottom-0 z-40 flex h-[86dvh] flex-col border-t border-line px-4 pb-4 sm:inset-x-auto sm:top-16 sm:right-0 sm:h-auto sm:w-105 sm:border-t-0 sm:border-l">
      <div className="absolute top-3 right-3 z-10 flex">
        <Link to="/virtual-assistant" onClick={onClose} className="btn-icon" aria-label={L('Buka layar penuh', 'Open full screen')} title={L('Layar penuh', 'Full screen')}><Maximize2 size={18} /></Link>
        <button type="button" className="btn-icon" onClick={onClose} aria-label={L('Tutup asisten', 'Close assistant')}><X size={20} /></button>
      </div>
      <Hologram mood={bot.mood} onTap={() => {}} className="h-44 w-full shrink-0 sm:h-64" />
      <Chat bot={bot} className="flex-1" />
    </aside>
  )
}

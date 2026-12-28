import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import Chat from '../components/Chat'
import Hologram from '../components/LazyHologram'
import { useStage } from '../lib/useScene'
import { useAssistant } from '../lib/useAssistant'
import { L } from '../lib/lang'

export default function Assistant() {
  const bot = useAssistant({ page: true })
  const [params, setParams] = useSearchParams()
  const stage = useStage()
  const asked = useRef(false)
  const query = params.get('q')
  const { send } = bot
  useEffect(() => { document.title = L('Asisten | Tasikmalaya Smart City', 'Assistant | Tasikmalaya Smart City') }, [])
  useEffect(() => {
    if (!query || asked.current) return
    asked.current = true
    setParams({}, { replace: true })
    send(query)
  }, [query, send, setParams])

  return (
    <div ref={stage} className="pointer-events-none relative flex h-[calc(100dvh-7.5rem)] flex-col lg:h-[calc(100dvh-4rem)] lg:flex-row">
      <div className="relative h-[34%] min-h-0 bg-[radial-gradient(closest-side,rgb(0_0_0/0.8),transparent)] lg:h-full lg:flex-1">
        <Hologram mood={bot.mood} onTap={() => {}} className="pointer-events-auto absolute inset-x-[12%] inset-y-0 h-full w-[76%]" />
      </div>
      <section className="glass pointer-events-auto flex min-h-0 flex-1 flex-col border-t border-line px-4 pt-4 pb-4 sm:px-6 lg:w-125 lg:flex-none lg:border-t-0 lg:border-l">
        <h1 className="text-[28px] leading-tight font-semibold">{L('Asisten kota', 'City assistant')}</h1>
        <Chat bot={bot} className="mt-1 flex-1" />
      </section>
    </div>
  )
}

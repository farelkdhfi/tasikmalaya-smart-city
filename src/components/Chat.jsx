import { ArrowUp, Mic, Square, Volume2, VolumeX } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { Link } from 'react-router-dom'
import { DeleteButton } from './ui'
import { B, L, live } from '../lib/lang'

const IDEAS = live([B('Apakah nanti hujan?', 'Will it rain later?'), B('Terbang ke Situ Gede', 'Fly to Situ Gede'), B('Rumah sakit terdekat', 'Nearest hospital'), B('Ubah kota jadi malam', 'Turn the city to night'), B('Gempa terbaru', 'Latest earthquakes'), B('Lampu jalan mati di depan rumah', 'Broken street light near my house')])
const MD = { a: ({ children, href }) => <a href={href} target="_blank" rel="noreferrer" className="link">{children}</a> }
const STATUS = live({ idle: B('Siap membantu', 'Ready to help'), listening: B('Mendengarkan…', 'Listening…'), thinking: B('Mencari jawaban…', 'Finding an answer…'), speaking: B('Menjawab', 'Answering'), alert: B('Keadaan darurat', 'Emergency') })

// Teks muncul bertahap hanya untuk jawaban yang baru datang.
function Reveal({ text, live, onStep }) {
  const [n, setN] = useState(() => (live && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : text.length))
  useEffect(() => {
    if (n >= text.length) return
    const id = setTimeout(() => { setN((v) => Math.min(text.length, v + Math.max(3, Math.round(text.length / 60)))); onStep?.() }, 22)
    return () => clearTimeout(id)
  }, [n, text, onStep])
  return <ReactMarkdown components={MD}>{text.slice(0, n)}</ReactMarkdown>
}

export default function Chat({ bot, className = '' }) {
  const { chat, mood, heard, fresh, send, listen, voice, toggleVoice, canListen, canSpeak, clear } = bot
  const [input, setInput] = useState('')
  const box = useRef(null)
  const stick = useCallback(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight }, [])
  useEffect(() => { if (chat.length) stick() }, [chat.length, mood, stick])
  const busy = mood === 'thinking'

  return (
    <div className={`flex min-h-0 flex-col ${className}`}>
      <div className="flex items-center justify-between gap-2 pb-2">
        <p className="text-[15px] text-muted" role="status">{STATUS[mood]}</p>
        <div className="flex items-center">
          {chat.length > 0 && <DeleteButton label={L('Hapus percakapan', 'Delete chat')} onDelete={clear} />}
          {canSpeak && <button type="button" className="btn-icon" aria-pressed={voice} onClick={toggleVoice} aria-label={voice ? L('Matikan suara jawaban', 'Turn off spoken answers') : L('Bacakan jawaban', 'Read answers aloud')} title={voice ? L('Matikan suara jawaban', 'Turn off spoken answers') : L('Bacakan jawaban', 'Read answers aloud')}>{voice ? <Volume2 size={19} /> : <VolumeX size={19} />}</button>}
        </div>
      </div>
      <div ref={box} className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1 [scrollbar-width:thin]">
        {chat.length === 0 && (
          <div className="pb-4">
            <p className="text-[17px] leading-relaxed">{L('Tanya soal kota ini, atau suruh kameranya terbang ke suatu tempat. Untuk keadaan darurat, telepon ', 'Ask about the city, or tell the camera to fly somewhere. In an emergency, call ')}<a className="link" href="tel:112">112</a>.</p>
            <ul className="mt-4 flex flex-wrap gap-2">{IDEAS.map((i) => <li key={i}><button type="button" className="btn btn-secondary" onClick={() => send(i)}>{i}</button></li>)}</ul>
          </div>
        )}
        <ol className="space-y-5" aria-live="polite">
          {chat.map((m) => (m.role === 'user'
            ? <li key={m.id} className="ml-auto w-fit max-w-[85%] rounded-3xl bg-azure-deep px-4 py-2.5 whitespace-pre-wrap">{m.text}</li>
            : (
              <li key={m.id} className="border-l-2 border-gold pl-4">
                <div className="space-y-3 leading-relaxed [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold [&_table]:block [&_table]:overflow-x-auto [&_ul]:list-disc [&_ul]:pl-5"><Reveal text={m.text} live={m.id === fresh} onStep={stick} /></div>
                {m.links?.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{m.links.map((l) => (l.to ? <Link key={l.label} to={l.to} className="btn btn-secondary">{l.label}</Link> : <a key={l.label} href={l.href} className={`btn ${l.href.startsWith('tel:') ? 'btn-danger' : 'btn-secondary'}`}>{l.label}</a>))}</div>}
                {m.ai && <p className="mt-2 text-sm text-muted">{L('Jawaban AI, bisa keliru. Pastikan lagi untuk hal penting.', 'AI answer, may be wrong. Double-check anything important.')}</p>}
              </li>
            )))}
        </ol>
        <div className="h-3" />
      </div>
      {mood === 'listening' && <p className="py-2 text-[17px] text-brand">{heard || L('Silakan bicara…', 'Go ahead, speak…')}</p>}
      <form className="flex gap-2 pt-3" onSubmit={(e) => { e.preventDefault(); if (busy) return; send(input); setInput('') }}>
        <input className="input" aria-label={L('Pertanyaan', 'Question')} placeholder={L('Tulis pertanyaan', 'Type a question')} maxLength={500} value={input} onChange={(e) => setInput(e.target.value)} />
        {canListen && <button type="button" className={`btn size-11 shrink-0 px-0! ${mood === 'listening' ? 'btn-danger' : 'btn-secondary'}`} onClick={listen} disabled={busy} aria-label={mood === 'listening' ? L('Berhenti mendengarkan', 'Stop listening') : L('Bicara', 'Speak')}>{mood === 'listening' ? <Square size={18} /> : <Mic size={19} />}</button>}
        <button className="btn btn-primary size-11 shrink-0 px-0!" disabled={busy || !input.trim()} aria-label={L('Kirim', 'Send')}><ArrowUp size={20} /></button>
      </form>
    </div>
  )
}

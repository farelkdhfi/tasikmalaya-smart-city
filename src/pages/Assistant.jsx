import { ArrowUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { Link, useSearchParams } from 'react-router-dom'
import { DeleteButton } from '../components/ui'
import { answerLocal, cityContext, suggestPages } from '../lib/assistant'
import { askAI, hasAI } from '../lib/groq'
import { NONE } from '../lib/reports'
import { read, uid, useStore, write } from '../lib/store'

const IDEAS = ['Apakah nanti hujan?', 'Gempa terbaru', 'Lampu jalan mati di depan rumah', 'KTP hilang', 'Rumah sakit terdekat', 'Buang baterai di mana?']
const MD = { a: ({ children, href }) => <a href={href} target="_blank" rel="noreferrer" className="link">{children}</a> }

async function reply(text, history) {
  let local
  try { local = await answerLocal(text) } catch { return { text: 'Datanya belum bisa diambil. Periksa koneksi internet, lalu tanyakan lagi.', links: [] } }
  if (local) return local
  if (hasAI) {
    try { return { text: await askAI(history, cityContext()), links: [], ai: true } } catch { /* lanjut ke saran halaman */ }
  }
  return suggestPages(text)
}

export default function Assistant() {
  const [chat, setChat] = useStore('chat', NONE)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [params, setParams] = useSearchParams()
  const end = useRef(null)
  const asked = useRef(false)
  const query = params.get('q')

  const send = async (raw) => {
    const text = raw.trim()
    if (!text || busy) return
    setInput('')
    setBusy(true)
    const history = [...read('chat', NONE), { id: uid(), role: 'user', text }]
    write('chat', history)
    const answer = await reply(text, history.slice(-10).map((m) => ({ role: m.role, content: m.text })))
    write('chat', [...read('chat', NONE), { id: uid(), role: 'assistant', ...answer }].slice(-100))
    setBusy(false)
  }

  useEffect(() => { document.title = 'Asisten | Tasikmalaya Smart City' }, [])
  useEffect(() => { if (chat.length) end.current?.scrollIntoView({ block: 'end' }) }, [chat.length, busy])
  useEffect(() => {
    if (!query || asked.current) return
    asked.current = true
    setParams({}, { replace: true })
    // eslint-disable-next-line react-hooks/set-state-in-effect -- pertanyaan dari kotak pencarian dikirim sekali saat halaman dibuka
    send(query)
  })

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-8rem)] max-w-3xl flex-col px-4 pt-8 sm:px-6 lg:min-h-[calc(100dvh-4rem)]">
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-[32px] leading-tight font-semibold md:text-[40px]">Asisten</h1>
        {chat.length > 0 && <DeleteButton label="Hapus percakapan" onDelete={() => setChat(NONE)} />}
      </div>
      <div className="flex-1 py-6">
        {chat.length === 0 && (
          <div>
            <p className="max-w-prose text-[17px] text-muted">Tanya soal cuaca, gempa, laporan, dokumen, atau layanan kota. Untuk keadaan darurat, telepon <a className="link" href="tel:112">112</a>.</p>
            <ul className="mt-6 divide-y divide-line border-y border-line">{IDEAS.map((i) => <li key={i}><button type="button" className="min-h-12 w-full py-2 text-left font-medium hover:text-brand" onClick={() => send(i)}>{i}</button></li>)}</ul>
          </div>
        )}
        <ol className="space-y-6" aria-live="polite">
          {chat.map((m) => (m.role === 'user'
            ? <li key={m.id} className="ml-auto w-fit max-w-[85%] rounded-2xl bg-brand px-4 py-2.5 whitespace-pre-wrap text-white">{m.text}</li>
            : (
              <li key={m.id} className="max-w-[92%]">
                <div className="space-y-3 leading-relaxed [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold [&_table]:block [&_table]:overflow-x-auto [&_ul]:list-disc [&_ul]:pl-5"><ReactMarkdown components={MD}>{m.text}</ReactMarkdown></div>
                {m.links?.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{m.links.map((l) => (l.to ? <Link key={l.label} to={l.to} className="btn btn-secondary">{l.label}</Link> : <a key={l.label} href={l.href} className={`btn ${l.href.startsWith('tel:') ? 'btn-danger' : 'btn-secondary'}`}>{l.label}</a>))}</div>}
                {m.ai && <p className="mt-2 text-sm text-muted">Jawaban AI, bisa keliru. Pastikan lagi untuk hal penting.</p>}
              </li>
            )))}
          {busy && <li className="text-muted">Mencari jawaban…</li>}
        </ol>
        <div ref={end} className="h-24" />
      </div>
      <form className="sticky bottom-14 flex gap-2 border-t border-line bg-white py-3 lg:bottom-0" onSubmit={(e) => { e.preventDefault(); send(input) }}>
        <input className="input" aria-label="Pertanyaan" placeholder="Tulis pertanyaan" maxLength={500} value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="btn btn-primary px-3" disabled={busy || !input.trim()} aria-label="Kirim"><ArrowUp size={20} /></button>
      </form>
    </div>
  )
}

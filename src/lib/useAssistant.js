import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { flyTo, pulse, setForecast, setScene } from '../world/bridge'
import { answerLocal, cityContext, suggestPages } from './assistant'
import { openAssistant, showCity } from './bus'
import { askAI, hasAI } from './groq'
import { NONE } from './reports'
import { read, uid, useStore, write } from './store'
import { toast } from './toast'

const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition
const canSpeak = 'speechSynthesis' in window
const plain = (md) => md.replace(/[*_#`>]/g, '').replace(/^- /gm, '').replace(/\[(.*?)\]\(.*?\)/g, '$1').replace(/°C?/g, ' derajat')

async function think(text, history) {
  let local
  try { local = await answerLocal(text) } catch { return { text: 'Datanya belum bisa diambil. Periksa koneksi internet, lalu tanyakan lagi.', links: [] } }
  if (local) return local
  if (hasAI) {
    try { return { text: await askAI(history, cityContext()), links: [], ai: true } } catch { /* lanjut ke saran halaman */ }
  }
  return suggestPages(text)
}

export function useAssistant({ page = false } = {}) {
  const [chat, setChat] = useStore('chat', NONE)
  const [voice, setVoice] = useStore('voice', false)
  const [mood, setMood] = useState('idle')
  const [heard, setHeard] = useState('')
  const [fresh, setFresh] = useState(null)
  const navigate = useNavigate()
  const rec = useRef(null)
  const busy = useRef(false)
  const alive = useRef(true)
  const timer = useRef(0)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      clearTimeout(timer.current)
      rec.current?.abort()
      if (canSpeak) speechSynthesis.cancel()
    }
  }, [])

  const settle = useCallback((ms) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMood('idle'), ms)
  }, [])

  const speak = useCallback((text, urgent) => {
    if (!canSpeak) return
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(plain(text).slice(0, 600))
    u.lang = 'id-ID'
    const id = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('id'))
    if (id) u.voice = id
    u.onstart = () => { clearTimeout(timer.current); setMood(urgent ? 'alert' : 'speaking') }
    u.onend = () => setMood('idle')
    u.onerror = () => settle(800)
    speechSynthesis.speak(u)
  }, [settle])

  const act = useCallback((a) => {
    if (a.sky !== undefined) setForecast(a.sky ? { hour: a.sky.hour, cloud: 0.35, rain: 0 } : null)
    if (a.markers) setScene({ markers: a.markers })
    if (a.fly) flyTo(a.fly.point, a.fly.r, [-0.17, 0])
    if (!page && (a.fly || a.sky !== undefined)) showCity(true)
    if (a.pulse) setTimeout(() => pulse(a.fly?.point, a.pulse), 900)
    if (a.go) {
      navigate(a.go)
      if (page) setTimeout(() => openAssistant(), 50)
    }
  }, [navigate, page])

  const send = useCallback(async (raw, spoken = false) => {
    const text = raw.trim()
    if (!text || busy.current) return
    busy.current = true
    if (canSpeak) speechSynthesis.cancel()
    setMood('thinking')
    const history = [...read('chat', NONE), { id: uid(), role: 'user', text }]
    write('chat', history)
    const [answer] = await Promise.all([
      think(text, history.slice(-10).map((m) => ({ role: m.role, content: m.text }))),
      new Promise((r) => setTimeout(r, 650)),
    ])
    const { text: reply, links, ai, mood: tone } = answer
    const id = uid()
    write('chat', [...read('chat', NONE), { id, role: 'assistant', text: reply, links, ai }].slice(-100))
    busy.current = false
    if (!alive.current) { act(answer); return }
    if (tone !== 'alert') setFresh(id) // jawaban darurat langsung tampil utuh
    setMood(tone ?? 'speaking')
    settle(Math.min(6000, 1400 + reply.length * 16))
    if (spoken || read('voice', false)) speak(reply, tone === 'alert')
    act(answer)
  }, [act, settle, speak])

  const listen = useCallback(() => {
    if (rec.current) { rec.current.stop(); return }
    if (canSpeak) speechSynthesis.cancel()
    const r = new Recognition()
    r.lang = 'id-ID'; r.interimResults = true; r.maxAlternatives = 1
    let final = ''
    r.onstart = () => { clearTimeout(timer.current); setHeard(''); setMood('listening') }
    r.onresult = (e) => {
      const t = [...e.results].map((x) => x[0].transcript).join(' ')
      setHeard(t)
      if (e.results[e.results.length - 1].isFinal) final = t
    }
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') toast('Izin mikrofon ditolak. Aktifkan mikrofon untuk situs ini di pengaturan browser.', 'danger')
      else if (e.error === 'no-speech') toast('Tidak ada suara yang terdengar. Coba lagi lebih dekat ke mikrofon.')
      else if (e.error !== 'aborted') toast('Suara belum bisa dikenali di browser ini. Ketik saja pertanyaannya.', 'danger')
    }
    r.onend = () => {
      rec.current = null
      setHeard('')
      if (!alive.current) return
      if (final) send(final, true); else setMood('idle')
    }
    rec.current = r
    try { r.start() } catch { rec.current = null; setMood('idle') }
  }, [send])

  const toggleVoice = () => { if (voice && canSpeak) speechSynthesis.cancel(); setVoice(!voice) }

  return { chat, mood, heard, fresh, send, listen, voice, toggleVoice, canListen: Boolean(Recognition), canSpeak, clear: () => { if (canSpeak) speechSynthesis.cancel(); setChat(NONE); setMood('idle') } }
}

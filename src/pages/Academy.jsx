import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Badge, Field, Notice, Page, Progress, Section } from '../components/ui'
import { COURSES } from '../data/courses'
import { COURSES_EN } from '../data/courses.en'
import { date } from '../lib/format'
import { useScene } from '../lib/useScene'
import { PLACES } from '../world/views'
import { useStore } from '../lib/store'
import { toast } from '../lib/toast'
import { L, getLang } from '../lib/lang'

const EMPTY = {}
const SCENE = { arcs: ['dadaha', 'alun-alun', 'asia plaza', 'cikurubuk', 'stasiun'].map((k, i) => [PLACES.unsil, PLACES[k], i % 2 ? 'gold' : 'brand']), markers: [{ id: 'unsil', point: PLACES.unsil, label: 'Universitas Siliwangi', tone: 'gold' }] }
const PROFILE = { name: '' }
const FRESH = { read: [], best: 0, doneAt: null }

function savePicture(course, name, doneAt, score) {
  const c = document.createElement('canvas')
  c.width = 1600; c.height = 1130
  const g = c.getContext('2d')
  const font = (w, s) => `${w} ${s}px "Hanken Grotesk Variable", sans-serif`
  g.fillStyle = '#fff'; g.fillRect(0, 0, 1600, 1130)
  g.fillStyle = '#000000'; g.fillRect(0, 0, 1600, 18)
  g.fillStyle = '#566074'; g.font = font(500, 34); g.fillText(L('Catatan belajar mandiri', 'Self-study record'), 130, 210)
  g.fillStyle = '#121a2b'
  let size = 96
  do { g.font = font(600, size); size -= 4 } while (g.measureText(name).width > 1340 && size > 30)
  g.fillText(name, 130, 400)
  g.font = font(500, 42); g.fillText(L('menyelesaikan kelas', 'completed the class'), 130, 500)
  g.font = font(600, 60); g.fillText(course.title, 130, 590)
  g.fillStyle = '#566074'; g.font = font(500, 34)
  g.fillText(L(`${date(doneAt)}, nilai kuis ${score}%`, `${date(doneAt)}, quiz score ${score}%`), 130, 700)
  g.font = font(400, 28); g.fillText(L('Tasikmalaya Smart City, akademi digital. Bukan sertifikat dari lembaga pemerintah.', 'Tasikmalaya Smart City, digital academy. Not a certificate from a government body.'), 130, 1000)
  const a = document.createElement('a')
  a.href = c.toDataURL('image/png'); a.download = `kelas-${course.id}.png`; a.click()
  toast(L('Catatan belajar diunduh', 'Study record downloaded'))
}

function Quiz({ course, onDone }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState([])
  const item = course.quiz[step]
  const chosen = answers[step]
  const last = step === course.quiz.length - 1
  const next = () => {
    if (!last) return setStep(step + 1)
    onDone(Math.round((answers.filter((a, i) => a === course.quiz[i].answer).length / course.quiz.length) * 100))
  }
  return (
    <div className="max-w-2xl">
      <p className="text-[15px] text-muted">{L('Pertanyaan ', 'Question ')}{step + 1}{L(' dari ', ' of ')}{course.quiz.length}</p>
      <fieldset className="mt-2">
        <legend className="text-xl font-semibold">{item.ask}</legend>
        <div className="mt-4 space-y-2">
          {item.options.map((o, i) => {
            const mark = chosen === undefined ? 'border-line hover:border-brand' : i === item.answer ? 'border-ok bg-ok-soft' : i === chosen ? 'border-danger bg-danger-soft' : 'border-line text-muted'
            return <button key={o} type="button" disabled={chosen !== undefined} onClick={() => setAnswers([...answers, i])} className={`block min-h-12 w-full rounded-2xl border px-5 py-3 text-left ${mark}`}>{o}{chosen !== undefined && i === item.answer && <span className="sr-only">{L(' (benar)', ' (correct)')}</span>}</button>
          })}
        </div>
      </fieldset>
      {chosen !== undefined && (
        <div className="mt-4 space-y-4" role="status">
          <p><strong className="font-semibold">{chosen === item.answer ? L('Benar.', 'Correct.') : L('Belum tepat.', 'Not quite.')}</strong> {item.why}</p>
          <button type="button" className="btn btn-primary" onClick={next}>{last ? L('Lihat nilai', 'See score') : L('Lanjut', 'Continue')}</button>
        </div>
      )}
    </div>
  )
}

function Course({ course, state, update, onBack }) {
  const first = course.lessons.findIndex((_, i) => !state.read.includes(i))
  const [view, setView] = useState(first === -1 ? 'hasil' : first)
  const [score, setScore] = useState(null)
  const [round, setRound] = useState(0)
  const [profile, setProfile] = useStore('profile', PROFILE)
  const lesson = course.lessons[view]
  const allRead = course.lessons.every((_, i) => state.read.includes(i))

  const readNext = () => {
    const read = state.read.includes(view) ? state.read : [...state.read, view]
    update({ ...state, read })
    setView(view + 1 < course.lessons.length ? view + 1 : 'kuis')
    window.scrollTo({ top: 0 })
  }
  const finish = (s) => {
    setScore(s)
    update({ ...state, best: Math.max(state.best, s), doneAt: state.doneAt ?? (s >= 60 ? Date.now() : null) })
    setView('hasil')
  }

  return (
    <Page title={course.title} lead={course.desc} actions={<button type="button" className="btn btn-secondary" onClick={onBack}>{L('Semua kelas', 'All classes')}</button>}>
      <div className="grid gap-10 lg:grid-cols-[15rem_1fr]">
        <ol className="self-start border-l border-line">
          {[...course.lessons.map((l, i) => [i, l.title, state.read.includes(i)]), ['kuis', L('Kuis', 'Quiz'), !!state.doneAt]].map(([id, label, done]) => (
            <li key={id}>
              <button type="button" disabled={id === 'kuis' && !allRead} aria-current={view === id ? 'step' : undefined} onClick={() => { setView(id); setRound((n) => n + 1) }}
                className={`-ml-px block w-full border-l-2 px-4 py-2.5 text-left disabled:text-muted ${view === id ? 'border-brand font-medium text-brand' : 'border-transparent hover:text-brand'}`}>{label}{done && <span className="text-muted">{L(', selesai', ', done')}</span>}</button>
            </li>
          ))}
        </ol>
        {lesson && (
          <article className="max-w-2xl">
            <h2 className="text-2xl font-semibold">{lesson.title}</h2>
            <div className="mt-4 space-y-4 text-[17px] leading-relaxed">{lesson.body.map((p) => <p key={p}>{p}</p>)}</div>
            <button type="button" className="btn btn-primary mt-8" onClick={readNext}>{view + 1 < course.lessons.length ? L('Selesai, lanjut', 'Done, continue') : L('Selesai, kerjakan kuis', 'Done, take the quiz')}</button>
          </article>
        )}
        {view === 'kuis' && <Quiz key={round} course={course} onDone={finish} />}
        {view === 'hasil' && (
          <div className="max-w-xl space-y-5">
            <h2 className="text-2xl font-semibold">{L('Nilai kuis ', 'Quiz score ')}{score ?? state.best}%</h2>
            {state.doneAt ? (
              <>
                <p>{L('Kelas ini selesai pada ', 'You completed this class on ')}{date(state.doneAt)}{L('. Nilai terbaikmu ', '. Your best score is ')}{state.best}%.</p>
                <form className="flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={(e) => { e.preventDefault(); savePicture(course, profile.name.trim(), state.doneAt, state.best) }}>
                  <Field label={L('Nama di catatan belajar', 'Name on the study record')} className="flex-1"><input className="input" required pattern=".*\S.*" title={L('Tulis namamu', 'Enter your name')} maxLength={60} value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></Field>
                  <button className="btn btn-primary">{L('Unduh gambar', 'Download image')}</button>
                </form>
              </>
            ) : <Notice tone="warn">{L('Nilai minimal 60% untuk menyelesaikan kelas. Baca lagi materinya, lalu coba ulang.', 'You need at least 60% to complete the class. Read the lessons again, then retry.')}</Notice>}
            <button type="button" className="btn btn-secondary" onClick={() => { setRound((n) => n + 1); setView(allRead ? 'kuis' : 0) }}>{L('Ulangi kuis', 'Retake quiz')}</button>
          </div>
        )}
      </div>
    </Page>
  )
}

export default function Academy() {
  const courses = getLang() === 'en' ? COURSES_EN : COURSES
  useScene(SCENE)
  const [progress, setProgress] = useStore('courses', EMPTY)
  const [params, setParams] = useSearchParams()
  const course = courses.find((c) => c.id === params.get('kelas'))
  if (course) {
    return <Course key={course.id} course={course} state={progress[course.id] ?? FRESH} onBack={() => setParams({})} update={(s) => setProgress((p) => ({ ...p, [course.id]: s }))} />
  }
  const done = courses.filter((c) => progress[c.id]?.doneAt).length
  return (
    <Page title={L('Akademi digital', 'Digital academy')} lead={L('Kelas singkat yang bisa diselesaikan dalam sekali duduk. Kemajuanmu tersimpan otomatis.', 'Short classes you can finish in one sitting. Your progress is saved automatically.')}>
      <Section title={L('Kelas', 'Classes')} note={L(`${done} dari ${courses.length} kelas selesai`, `${done} of ${courses.length} classes completed`)}>
        <ul className="divide-y divide-line border-y border-line">
          {courses.map((c) => {
            const s = progress[c.id] ?? FRESH
            const steps = s.read.length + (s.doneAt ? 1 : 0)
            return (
              <li key={c.id} className="grid items-center gap-x-8 gap-y-3 py-5 md:grid-cols-[1fr_12rem_9rem]">
                <div><p className="text-lg font-semibold">{c.title}</p><p className="text-[15px] text-muted">{c.desc} {c.lessons.length}{L(' materi, ', ' lessons, ')}{c.quiz.length}{L(' pertanyaan.', ' questions.')}</p></div>
                {s.doneAt ? <span><Badge tone="ok">{L('Selesai, nilai ', 'Done, score ')}{s.best}%</Badge></span> : <Progress value={steps} max={c.lessons.length + 1} label={L(`Kemajuan ${c.title}`, `${c.title} progress`)} />}
                <button type="button" className={`btn ${s.doneAt ? 'btn-secondary' : 'btn-primary'}`} onClick={() => setParams({ kelas: c.id })}>{s.doneAt ? L('Buka lagi', 'Open again') : steps ? L('Lanjutkan', 'Continue') : L('Mulai', 'Start')}</button>
              </li>
            )
          })}
        </ul>
      </Section>
    </Page>
  )
}

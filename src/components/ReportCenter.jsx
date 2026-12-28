import { Copy, ImagePlus, LocateFixed, Phone, Plus, Share2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { copy, share, shrinkImage, waLink } from '../lib/files'
import { dateTime, relative, useNow } from '../lib/format'
import { locate, mapsLink, reverse } from '../lib/geo'
import { CATEGORIES, STATUS, logText, reportText, useReports } from '../lib/reports'
import { toast } from '../lib/toast'
import MapView from './MapView'
import { Badge, DeleteButton, Dialog, Empty, Field, Notice, Section, Segmented } from './ui'
import { L } from '../lib/lang'

function ReportForm({ categories, preset, onSave }) {
  const [category, setCategory] = useState(preset?.category ?? categories[0])
  const [title, setTitle] = useState(preset?.title ?? '')
  const [desc, setDesc] = useState(preset?.desc ?? '')
  const [place, setPlace] = useState(preset?.place ?? '')
  const [point, setPoint] = useState(preset?.point ?? null)
  const [photo, setPhoto] = useState(preset?.photo ?? null)
  const [busy, setBusy] = useState(false)

  const setLocation = async (p) => {
    setPoint(p)
    try { setPlace(await reverse(p)) } catch { /* titik tetap tersimpan tanpa nama jalan */ }
  }
  const useMine = async () => {
    setBusy(true)
    try { await setLocation((await locate()).point) } catch (e) { toast(e.message, 'danger') }
    setBusy(false)
  }
  const addPhoto = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try { setPhoto(await shrinkImage(file)) } catch (err) { toast(err.message, 'danger') }
  }

  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); onSave({ category, title: title.trim(), desc: desc.trim(), place: place.trim(), point, photo }) }}>
      <Field label={L('Jenis masalah', 'Type of problem')}>
        <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => <option key={c} value={c}>{CATEGORIES[c].label}</option>)}
        </select>
      </Field>
      <Field label={L('Apa yang terjadi?', 'What happened?')}>
        <input className="input" required maxLength={90} pattern=".*\S.*" title={L('Tulis judul laporan', 'Enter a report title')} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={L('Lampu jalan mati di depan SDN', 'Street light out in front of the school')} />
      </Field>
      <Field label={L('Rincian', 'Details')} hint={L('Sejak kapan, dan apa akibatnya.', 'Since when, and what it has caused.')}>
        <textarea className="input" rows={3} maxLength={1000} value={desc} onChange={(e) => setDesc(e.target.value)} />
      </Field>
      <div>
        <Field label={L('Lokasi', 'Location')}><input className="input" value={place} onChange={(e) => setPlace(e.target.value)} placeholder={L('Nama jalan atau patokan', 'Street name or landmark')} /></Field>
        <div className="mt-3"><MapView onPick={setLocation} picked={point} center={point ?? undefined} zoom={point ? 16 : 13} className="h-52" label={L('Pilih titik lokasi', 'Choose a location')} /></div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted">{L('Ketuk peta untuk menandai titiknya.', 'Tap the map to mark the spot.')}</p>
          <button type="button" className="btn btn-ghost" onClick={useMine} disabled={busy}><LocateFixed size={16} />{busy ? L('Membaca lokasi…', 'Reading location…') : L('Pakai lokasi saya', 'Use my location')}</button>
        </div>
      </div>
      <div className="flex items-center gap-4">
        {photo && <img src={photo} alt={L('Foto laporan', 'Report photo')} className="size-20 rounded-lg object-cover" />}
        <label className="btn btn-secondary cursor-pointer focus-within:outline-2 focus-within:outline-brand"><ImagePlus size={17} />{photo ? L('Ganti foto', 'Change photo') : L('Tambah foto', 'Add photo')}<input type="file" accept="image/*" className="sr-only" onChange={addPhoto} /></label>
        {photo && <button type="button" className="btn btn-ghost" onClick={() => setPhoto(null)}>{L('Hapus foto', 'Remove photo')}</button>}
      </div>
      <button className="btn btn-primary w-full">{L('Simpan laporan', 'Save report')}</button>
    </form>
  )
}

function Detail({ report: r, onEdit, setStatus, remove }) {
  const text = reportText(r)
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2"><Badge tone={STATUS[r.status].tone}>{STATUS[r.status].label}</Badge><span className="text-[15px] text-muted">{CATEGORIES[r.category].label}, {dateTime(r.at)}</span></div>
      {r.desc && <p className="whitespace-pre-wrap">{r.desc}</p>}
      {r.photo && <img src={r.photo} alt="" className="max-h-80 w-full rounded-xl object-cover" />}
      {(r.place || r.point) && <p className="text-[15px]">{r.place}{r.point && <> <a className="link" href={mapsLink(r.point)} target="_blank" rel="noreferrer">{L('Buka peta', 'Open map')}</a></>}</p>}
      {r.status === 'draf' && (
        <Notice tone="warn">{L('Laporan ini baru tersimpan di browser kamu, belum sampai ke petugas. Kirim lewat WhatsApp ke RT, kelurahan, atau dinas terkait. Kalau ada yang terancam bahaya, telepon 112.', 'This report is only saved in your browser and has not reached any officer yet. Send it by WhatsApp to your neighbourhood head, the village office or the relevant agency. If anyone is in danger, call 112.')}</Notice>
      )}
      <div className="flex flex-wrap gap-2">
        <a className="btn btn-primary" href={waLink(text)} target="_blank" rel="noreferrer">{L('Kirim lewat WhatsApp', 'Send by WhatsApp')}</a>
        <button type="button" className="btn btn-secondary" onClick={() => share(r.title, text)}><Share2 size={16} />{L('Bagikan', 'Share')}</button>
        <button type="button" className="btn btn-secondary" onClick={() => copy(text)}><Copy size={16} />{L('Salin teks', 'Copy text')}</button>
        <a className="btn btn-secondary" href="tel:112"><Phone size={16} />112</a>
      </div>
      <Field label={L('Status', 'Status')}>
        <select className="input" value={r.status} onChange={(e) => { if (setStatus(r.id, e.target.value)) toast(L('Status diperbarui', 'Status updated')) }}>
          {Object.entries(STATUS).map(([id, s]) => <option key={id} value={id}>{s.label}</option>)}
        </select>
      </Field>
      <div>
        <h3 className="mb-2 text-[15px] font-medium">{L('Riwayat', 'History')}</h3>
        <ul className="space-y-1 text-[15px] text-muted">{r.log.map((l, i) => <li key={i}>{dateTime(l.at)}: {logText(l)}</li>)}</ul>
      </div>
      <div className="flex justify-between border-t border-line pt-4">
        <button type="button" className="btn btn-ghost" onClick={onEdit}>{L('Ubah laporan', 'Edit report')}</button>
        <DeleteButton onDelete={remove} />
      </div>
    </div>
  )
}

const ALL = Object.keys(CATEGORIES)

export default function ReportCenter({ categories = ALL, title = L('Laporan kamu', 'Your reports'), note, preset, showMap = false, onClosePreset }) {
  const { reports, add, edit, setStatus, remove } = useReports()
  const now = useNow()
  const [form, setForm] = useState(preset ?? null)
  const [openId, setOpenId] = useState(null)
  const [filter, setFilter] = useState('semua')
  const [query, setQuery] = useState('')

  const mine = useMemo(() => reports.filter((r) => categories.includes(r.category)), [reports, categories])
  const list = useMemo(() => mine.filter((r) => (filter === 'semua' || r.status === filter)
    && `${r.title} ${r.desc} ${r.place}`.toLowerCase().includes(query.trim().toLowerCase())), [mine, filter, query])
  const markers = useMemo(() => list.filter((r) => r.point).map((r) => ({ id: r.id, point: r.point, label: r.title, tone: r.status === 'selesai' ? 'ok' : r.status === 'kirim' ? 'brand' : 'warn', onClick: () => setOpenId(r.id) })), [list])
  const opened = reports.find((r) => r.id === openId)

  const close = () => { setForm(null); onClosePreset?.() }
  const save = (data) => {
    if (form.id) {
      if (edit(form.id, data)) { toast(L('Laporan diperbarui', 'Report updated')); setOpenId(form.id); close() }
      return
    }
    const item = add(data)
    if (item) { toast(L('Laporan disimpan', 'Report saved')); setOpenId(item.id); close() }
  }
  const newButton = <button type="button" className="btn btn-primary" onClick={() => setForm({})}><Plus size={17} />{L('Buat laporan', 'New report')}</button>

  return (
    <Section title={title} note={note} action={mine.length > 0 && newButton}>
      {mine.length === 0 ? (
        <Empty action={newButton}>{L('Belum ada laporan. Catat masalahnya lengkap dengan foto dan titik peta, lalu kirim ke petugas lewat WhatsApp.', 'No reports yet. Record the problem with a photo and a map pin, then send it to an officer by WhatsApp.')}</Empty>
      ) : (
        <>
          {(showMap || mine.length > 4) && (
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <Segmented label={L('Saring status', 'Filter by status')} value={filter} onChange={setFilter} options={[['semua', L('Semua', 'All')], ['draf', L('Belum', 'Not sent')], ['kirim', L('Disampaikan', 'Sent')], ['selesai', L('Selesai', 'Done')]]} />
              <input className="input md:max-w-64" type="search" placeholder={L('Cari laporan', 'Search reports')} aria-label={L('Cari laporan', 'Search reports')} value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
          )}
          <div className={showMap ? 'grid gap-6 lg:grid-cols-[1fr_1.1fr]' : ''}>
            {list.length === 0 ? <p className="py-6 text-muted">{L('Tidak ada laporan yang cocok dengan saringan ini.', 'No reports match this filter.')}</p> : (
              <ul className="self-start divide-y divide-line border-y border-line">
                {list.map((r) => (
                  <li key={r.id}>
                    <button type="button" onClick={() => setOpenId(r.id)} className="flex w-full items-center gap-4 py-3.5 text-left hover:bg-wash md:px-2">
                      {r.photo && <img src={r.photo} alt="" className="size-12 rounded-lg object-cover" />}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{r.title}</span>
                        <span className="block truncate text-[15px] text-muted">{relative(r.at, now)}{r.place && `, ${r.place}`}</span>
                      </span>
                      <Badge tone={STATUS[r.status].tone}>{STATUS[r.status].label}</Badge>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {showMap && <MapView markers={markers} fit className="h-80 lg:h-115" label={L('Peta laporan', 'Report map')} />}
          </div>
        </>
      )}
      <Dialog open={form !== null} onClose={close} title={form?.id ? L('Ubah laporan', 'Edit report') : L('Buat laporan', 'New report')}>
        <ReportForm categories={categories} preset={form} onSave={save} />
      </Dialog>
      <Dialog open={!!opened && form === null} onClose={() => setOpenId(null)} title={opened?.title ?? ''}>
        {opened && <Detail report={opened} setStatus={setStatus} onEdit={() => setForm(opened)} remove={() => { remove(opened.id); setOpenId(null); toast(L('Laporan dihapus', 'Report deleted')) }} />}
      </Dialog>
    </Section>
  )
}

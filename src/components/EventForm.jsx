import { useState } from 'react'
import { EVENT_TYPES } from '../lib/events'
import { isoDay } from '../lib/format'
import { DeleteButton, Field } from './ui'

export default function EventForm({ value, onSave, onDelete, lockType }) {
  const [e, setE] = useState({ title: '', date: isoDay(), time: '08:00', place: '', type: 'umum', note: '', ...value })
  const set = (k) => (ev) => setE({ ...e, [k]: ev.target.value })
  return (
    <form className="space-y-4" onSubmit={(ev) => { ev.preventDefault(); onSave({ ...e, title: e.title.trim() }) }}>
      <Field label={lockType === 'kesehatan' ? 'Keperluan' : 'Nama kegiatan'}><input className="input" required maxLength={90} pattern=".*\S.*" title="Tulis nama kegiatan" value={e.title} onChange={set('title')} placeholder={lockType === 'kesehatan' ? 'Kontrol gigi' : ''} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Tanggal"><input type="date" className="input" required value={e.date} onChange={set('date')} /></Field>
        <Field label="Jam"><input type="time" className="input" required value={e.time} onChange={set('time')} /></Field>
      </div>
      <Field label="Tempat"><input className="input" value={e.place} onChange={set('place')} /></Field>
      {!lockType && <Field label="Jenis"><select className="input" value={e.type} onChange={set('type')}>{Object.entries(EVENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>}
      <Field label="Catatan"><textarea className="input" rows={2} value={e.note} onChange={set('note')} /></Field>
      <div className="flex justify-between gap-3">
        {e.id ? <DeleteButton onDelete={() => onDelete(e.id)} /> : <span />}
        <button className="btn btn-primary">Simpan</button>
      </div>
    </form>
  )
}

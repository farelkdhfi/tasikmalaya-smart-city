import { useState } from 'react'
import { EVENT_TYPES } from '../lib/events'
import { isoDay } from '../lib/format'
import { DeleteButton, Field } from './ui'
import { L } from '../lib/lang'

export default function EventForm({ value, onSave, onDelete, lockType }) {
  const [e, setE] = useState({ title: '', date: isoDay(), time: '08:00', place: '', type: 'umum', note: '', ...value })
  const set = (k) => (ev) => setE({ ...e, [k]: ev.target.value })
  return (
    <form className="space-y-4" onSubmit={(ev) => { ev.preventDefault(); onSave({ ...e, title: e.title.trim() }) }}>
      <Field label={lockType === 'kesehatan' ? L('Keperluan', 'Purpose') : L('Nama kegiatan', 'Event name')}><input className="input" required maxLength={90} pattern=".*\S.*" title={L('Tulis nama kegiatan', 'Enter the event name')} value={e.title} onChange={set('title')} placeholder={lockType === 'kesehatan' ? L('Kontrol gigi', 'Dental check-up') : ''} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label={L('Tanggal', 'Date')}><input type="date" className="input" required value={e.date} onChange={set('date')} /></Field>
        <Field label={L('Jam', 'Time')}><input type="time" className="input" required value={e.time} onChange={set('time')} /></Field>
      </div>
      <Field label={L('Tempat', 'Place')}><input className="input" value={e.place} onChange={set('place')} /></Field>
      {!lockType && <Field label={L('Jenis', 'Type')}><select className="input" value={e.type} onChange={set('type')}>{Object.entries(EVENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>}
      <Field label={L('Catatan', 'Notes')}><textarea className="input" rows={2} value={e.note} onChange={set('note')} /></Field>
      <div className="flex justify-between gap-3">
        {e.id ? <DeleteButton onDelete={() => onDelete(e.id)} /> : <span />}
        <button className="btn btn-primary">{L('Simpan', 'Save')}</button>
      </div>
    </form>
  )
}

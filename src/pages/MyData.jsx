import { DeleteButton, Field, Page, Section, Stats } from '../components/ui'
import { DISTRICTS } from '../data/places'
import { download } from '../lib/files'
import { isoDay } from '../lib/format'
import { NONE } from '../lib/reports'
import { clearAll, exportAll, importAll, useStore } from '../lib/store'
import { toast } from '../lib/toast'
import { useDistrict } from '../lib/weather'

const PROFILE = { name: '' }

export default function MyData() {
  const [profile, setProfile] = useStore('profile', PROFILE)
  const [district, setDistrict] = useDistrict()
  const [reports] = useStore('reports', NONE)
  const [events] = useStore('events', NONE)
  const [children] = useStore('children', NONE)
  const [contacts] = useStore('contacts', NONE)

  const [lite, setLite] = useStore('lite', false)

  const restore = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      let json
      try { json = JSON.parse(await file.text()) } catch { throw new Error('Berkas tidak bisa dibaca. Pilih berkas .json dari tombol Unduh cadangan.') }
      importAll(json)
      toast('Data dipulihkan')
    } catch (err) { toast(err.message, 'danger') }
  }

  return (
    <Page title="Data saya" lead="Semua yang kamu isi tersimpan di browser ini. Tidak ada akun dan tidak ada server.">
      <Stats items={[['Laporan', reports.length], ['Kegiatan', events.length], ['Data anak', children.length], ['Kontak keluarga', contacts.length]]} />
      <Section title="Profil">
        <div className="grid max-w-2xl gap-4 md:grid-cols-2">
          <Field label="Nama" hint="Dipakai di catatan belajar."><input className="input" autoComplete="name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></Field>
          <Field label="Kecamatan" hint="Dipakai untuk cuaca dan kualitas udara."><select className="input" value={district} onChange={(e) => setDistrict(e.target.value)}>{DISTRICTS.map((d) => <option key={d.name}>{d.name}</option>)}</select></Field>
        </div>
      </Section>
      <Section title="Kota 3D" note="Matikan kalau HP terasa berat atau baterai menipis. Semua layanan tetap jalan.">
        <button type="button" className="btn btn-secondary" aria-pressed={lite} onClick={() => setLite(!lite)}>{lite ? 'Nyalakan kota 3D' : 'Matikan kota 3D'}</button>
      </Section>
      <Section title="Cadangan" note="Unduh sebelum ganti HP atau membersihkan browser, lalu pulihkan di perangkat baru. Isinya data pribadi, jadi simpan di tempat aman.">
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" onClick={() => download(`cadangan-tasikmalaya-${isoDay()}.json`, JSON.stringify(exportAll()), 'application/json')}>Unduh cadangan</button>
          <label className="btn btn-secondary cursor-pointer focus-within:outline-2 focus-within:outline-brand">Pulihkan dari berkas<input type="file" accept="application/json,.json" className="sr-only" onChange={restore} /></label>
        </div>
      </Section>
      <Section title="Hapus semua data" note="Laporan, agenda, data anak, dan catatan kesehatan di browser ini hilang permanen.">
        <DeleteButton label="Hapus semua data" className="btn btn-danger" onDelete={() => { clearAll(); toast('Semua data dihapus') }} />
      </Section>
    </Page>
  )
}

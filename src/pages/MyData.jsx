import { DeleteButton, Field, Page, Section, Stats } from '../components/ui'
import { DISTRICTS } from '../data/places'
import { download } from '../lib/files'
import { isoDay } from '../lib/format'
import { NONE } from '../lib/reports'
import { clearAll, exportAll, importAll, useStore } from '../lib/store'
import { toast } from '../lib/toast'
import { useDistrict } from '../lib/weather'
import { L } from '../lib/lang'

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
      try { json = JSON.parse(await file.text()) } catch { throw new Error(L('Berkas tidak bisa dibaca. Pilih berkas .json dari tombol Unduh cadangan.', 'The file could not be read. Choose the .json file from the Download backup button.')) }
      importAll(json)
      toast(L('Data dipulihkan', 'Data restored'))
    } catch (err) { toast(err.message, 'danger') }
  }

  return (
    <Page title={L('Data saya', 'My data')} lead={L('Semua yang kamu isi tersimpan di browser ini. Tidak ada akun dan tidak ada server.', 'Everything you enter stays in this browser. There are no accounts and no server.')}>
      <Stats items={[[L('Laporan', 'Reports'), reports.length], [L('Kegiatan', 'Events'), events.length], [L('Data anak', 'Children'), children.length], [L('Kontak keluarga', 'Family contacts'), contacts.length]]} />
      <Section title={L('Profil', 'Profile')}>
        <div className="grid max-w-2xl gap-4 md:grid-cols-2">
          <Field label={L('Nama', 'Name')} hint={L('Dipakai di catatan belajar.', 'Used on study records.')}><input className="input" autoComplete="name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></Field>
          <Field label={L('Kecamatan', 'District')} hint={L('Dipakai untuk cuaca dan kualitas udara.', 'Used for weather and air quality.')}><select className="input" value={district} onChange={(e) => setDistrict(e.target.value)}>{DISTRICTS.map((d) => <option key={d.name}>{d.name}</option>)}</select></Field>
        </div>
      </Section>
      <Section title={L('Kota 3D', '3D city')} note={L('Matikan kalau HP terasa berat atau baterai menipis. Semua layanan tetap jalan.', 'Turn it off if your phone feels slow or the battery is low. Every service still works.')}>
        <button type="button" className="btn btn-secondary" aria-pressed={lite} onClick={() => setLite(!lite)}>{lite ? L('Nyalakan kota 3D', 'Turn on 3D city') : L('Matikan kota 3D', 'Turn off 3D city')}</button>
      </Section>
      <Section title={L('Cadangan', 'Backup')} note={L('Unduh sebelum ganti HP atau membersihkan browser, lalu pulihkan di perangkat baru. Isinya data pribadi, jadi simpan di tempat aman.', 'Download it before changing phones or clearing your browser, then restore it on the new device. It holds personal data, so keep it somewhere safe.')}>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" onClick={() => download(`cadangan-tasikmalaya-${isoDay()}.json`, JSON.stringify(exportAll()), 'application/json')}>{L('Unduh cadangan', 'Download backup')}</button>
          <label className="btn btn-secondary cursor-pointer focus-within:outline-2 focus-within:outline-brand">{L('Pulihkan dari berkas', 'Restore from file')}<input type="file" accept="application/json,.json" className="sr-only" onChange={restore} /></label>
        </div>
      </Section>
      <Section title={L('Hapus semua data', 'Delete all data')} note={L('Laporan, agenda, data anak, dan catatan kesehatan di browser ini hilang permanen.', 'Reports, events, children and health notes in this browser are gone for good.')}>
        <DeleteButton label={L('Hapus semua data', 'Delete all data')} className="btn btn-danger" onDelete={() => { clearAll(); toast(L('Semua data dihapus', 'All data deleted')) }} />
      </Section>
    </Page>
  )
}

import { useEffect, useMemo, useState } from 'react'
import CCTVPlayer from '../components/CCTVPlayer'
import ReportCenter from '../components/ReportCenter'
import { MoreLink, Page, Section, Segmented } from '../components/ui'
import { CAMERAS, streamUrl } from '../data/cctv'
import { useScene } from '../lib/useScene'
import { useStore } from '../lib/store'
import { L } from '../lib/lang'

const DEFAULT = { layout: 2, ids: ['simpanglima', 'masjidagungptz'] }
const LALIN = ['lalin', 'jalan']

export default function Traffic() {
  const [view, setView] = useStore('cctv', DEFAULT)
  const [online, setOnline] = useState({})
  const ids = useMemo(() => view.ids.filter((id) => CAMERAS.some((c) => c.id === id)).slice(0, view.layout), [view])

  useEffect(() => {
    let alive = true
    const check = () => CAMERAS.forEach(async ({ id }) => {
      let ok = false
      try { ok = (await fetch(streamUrl(id), { cache: 'no-store', signal: AbortSignal.timeout(12000) })).ok } catch { /* dianggap mati */ }
      if (alive) setOnline((o) => ({ ...o, [id]: ok }))
    })
    check()
    const t = setInterval(check, 60e3)
    return () => { alive = false; clearInterval(t) }
  }, [])

  const setLayout = (n) => {
    const rest = CAMERAS.map((c) => c.id).filter((id) => !view.ids.includes(id) && online[id] !== false)
    setView({ layout: n, ids: [...view.ids, ...rest].slice(0, Math.max(n, view.ids.length)) })
  }
  const toggle = (id) => setView(ids.includes(id)
    ? { ...view, layout: Math.max(1, ids.length > 1 ? view.layout : 1), ids: ids.length > 1 ? ids.filter((x) => x !== id) : ids }
    : { ...view, ids: [id, ...ids].slice(0, view.layout) })

  useScene(useMemo(() => ({
    markers: CAMERAS.filter((c) => c.point).map((c) => ({
      id: c.id, point: c.point, label: c.name, sub: online[c.id] === false ? L('Tidak ada siaran', 'No stream') : ids.includes(c.id) ? L('Sedang ditampilkan', 'Showing now') : L('Ketuk untuk menonton', 'Tap to watch'),
      tone: online[c.id] === false ? 'danger' : ids.includes(c.id) ? 'gold' : 'brand',
      onClick: () => { if (!ids.includes(c.id)) setView((v) => ({ ...v, ids: [c.id, ...ids].slice(0, v.layout) })); document.getElementById('layar')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) },
    })),
  }), [online, ids, setView]))

  return (
    <Page title={L('CCTV lalu lintas', 'Traffic CCTV')} lead={L('Siaran langsung kamera ATCS Kota Tasikmalaya.', 'Live Tasikmalaya City ATCS cameras.')}
      actions={<Segmented label={L('Jumlah layar', 'Number of screens')} value={view.layout} onChange={setLayout} options={[[1, L('1 layar', '1 screen')], [2, L('2 layar', '2 screens')], [4, L('4 layar', '4 screens')]]} />}>
      <div id="layar" className={`grid scroll-mt-20 gap-6 ${view.layout > 1 ? 'md:grid-cols-2' : ''}`}>
        {ids.map((id) => <CCTVPlayer key={id} camera={CAMERAS.find((c) => c.id === id)} />)}
      </div>
      <Section title={L('Semua kamera', 'All cameras')} note={L('Pilih kamera untuk ditampilkan. Pilihanmu diingat untuk kunjungan berikutnya.', 'Choose which cameras to show. Your choice is remembered for next time.')} action={<MoreLink to="/Transport">{L('Cari rute', 'Find a route')}</MoreLink>}>
        <ul className="grid gap-x-10 border-t border-line md:grid-cols-2">
          {CAMERAS.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-4 border-b border-line py-3">
              <div>
                <p className="font-medium">{c.name}</p>
                <p className={`text-[15px] ${online[c.id] === false ? 'text-danger' : 'text-muted'}`}>{online[c.id] === undefined ? L('Memeriksa…', 'Checking…') : online[c.id] ? L('Siaran aktif', 'Streaming') : L('Tidak ada siaran', 'No stream')}</p>
              </div>
              <button type="button" aria-pressed={ids.includes(c.id)} className="btn btn-secondary" disabled={ids.length === 1 && ids[0] === c.id} onClick={() => toggle(c.id)}>{ids.includes(c.id) ? L('Sembunyikan', 'Hide') : L('Tampilkan', 'Show')}</button>
            </li>
          ))}
        </ul>
      </Section>
      <ReportCenter categories={LALIN} title={L('Laporan jalan', 'Road reports')} />
    </Page>
  )
}

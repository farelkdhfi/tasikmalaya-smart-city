import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import ReportCenter from '../components/ReportCenter'
import { Page } from '../components/ui'
import { downloadCsv } from '../lib/files'
import { dateTime } from '../lib/format'
import { useScene } from '../lib/useScene'
import { flyTo } from '../world/bridge'
import { CATEGORIES, STATUS, useReports } from '../lib/reports'

export default function Reports() {
  const [params, setParams] = useSearchParams()
  const { reports } = useReports()
  useScene(useMemo(() => ({
    markers: reports.filter((r) => r.point).map((r) => ({ id: r.id, point: r.point, label: r.title, sub: STATUS[r.status].label, tone: r.status === 'selesai' ? 'ok' : r.status === 'kirim' ? 'brand' : 'warn', onClick: () => flyTo(r.point, 60) })),
  }), [reports]))
  const category = params.get('jenis')
  const preset = params.get('baru') ? { title: params.get('judul') ?? '', category: category in CATEGORIES ? category : 'jalan' } : undefined
  const csv = () => downloadCsv('laporan-warga.csv', ['Waktu', 'Jenis', 'Judul', 'Rincian', 'Lokasi', 'Lintang', 'Bujur', 'Status'],
    reports.map((r) => [dateTime(r.at), CATEGORIES[r.category].label, r.title, r.desc, r.place, r.point?.[0], r.point?.[1], STATUS[r.status].label]))
  return (
    <Page title="Laporan" lead="Catat masalah di sekitarmu, sampaikan ke petugas, dan pantau sampai selesai."
      actions={reports.length > 0 && <button type="button" className="btn btn-secondary" onClick={csv}>Unduh CSV</button>}>
      <ReportCenter key={params.get('baru') ? 'baru' : 'daftar'} title="Semua laporan" showMap preset={preset} onClosePreset={() => params.size > 0 && setParams({}, { replace: true })} />
    </Page>
  )
}

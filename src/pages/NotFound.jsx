import { Link } from 'react-router-dom'
import { Page } from '../components/ui'
import { L } from '../lib/lang'

export default function NotFound() {
  return <Page title={L('Halaman tidak ditemukan', 'Page not found')} lead={L('Alamatnya mungkin salah ketik atau halamannya sudah dipindah.', 'The address may be mistyped, or the page has moved.')}><Link to="/" className="btn btn-primary">{L('Kembali ke beranda', 'Back to home')}</Link></Page>
}

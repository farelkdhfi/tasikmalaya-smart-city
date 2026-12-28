import { Link } from 'react-router-dom'
import { Page } from '../components/ui'

export default function NotFound() {
  return <Page title="Halaman tidak ditemukan" lead="Alamatnya mungkin salah ketik atau halamannya sudah dipindah."><Link to="/" className="btn btn-primary">Kembali ke beranda</Link></Page>
}

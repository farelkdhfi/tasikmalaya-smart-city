import { L } from './lang'

export async function pwnedCount(password) {
  const buf = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(password))
  const hash = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()
  // Hanya 5 karakter pertama dari hash yang dikirim, bukan kata sandinya.
  const res = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, { signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error('gagal')
  const line = (await res.text()).split('\n').find((l) => l.startsWith(hash.slice(5)))
  return line ? Number(line.split(':')[1]) : 0
}

export function strength(p) {
  const pool = (/[a-z]/.test(p) ? 26 : 0) + (/[A-Z]/.test(p) ? 26 : 0) + (/\d/.test(p) ? 10 : 0) + (/[^a-zA-Z0-9]/.test(p) ? 32 : 0)
  const unique = new Set(p).size
  let bits = p.length * Math.log2(pool || 1) * Math.min(1, unique / Math.max(1, p.length * 0.6))
  const weak = /password|qwerty|12345|11111|abc123|bismillah|sayang|indonesia|tasik|admin|(19|20)\d\d$/i.test(p)
  if (weak) bits *= 0.45
  if (p.length < 8 || bits < 35) return { score: 1, label: L('Lemah', 'Weak'), tone: 'danger', weak }
  if (p.length < 12 || bits < 60) return { score: 2, label: L('Cukup', 'Fair'), tone: 'warn', weak }
  return { score: 3, label: L('Kuat', 'Strong'), tone: 'ok', weak }
}

export function randomPassword(length = 18) {
  const chars = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#%&*-_+?'
  const limit = 256 - (256 % chars.length)
  let out = ''
  while (out.length < length) {
    for (const b of crypto.getRandomValues(new Uint8Array(length * 2))) if (b < limit && out.length < length) out += chars[b % chars.length]
  }
  return out
}

const SHORT = ['bit.ly', 's.id', 'tinyurl.com', 't.co', 'cutt.ly', 'is.gd', 'rebrand.ly', 'shorturl.at', 'goo.gl', 'ow.ly']
const RISKY = ['xyz', 'top', 'click', 'icu', 'tk', 'ml', 'ga', 'cf', 'gq', 'buzz', 'rest', 'cam', 'quest', 'sbs', 'cfd', 'lol']
const BRANDS = {
  bca: ['bca.co.id', 'klikbca.com', 'bcadigital.co.id'], bri: ['bri.co.id'], bni: ['bni.co.id'], mandiri: ['bankmandiri.co.id'], bsi: ['bankbsi.co.id'], bjb: ['bankbjb.co.id'],
  dana: ['dana.id'], ovo: ['ovo.id'], gopay: ['gopay.co.id'], shopee: ['shopee.co.id', 'shopee.com'], tokopedia: ['tokopedia.com'], lazada: ['lazada.co.id', 'lazada.com'],
  whatsapp: ['whatsapp.com', 'whatsapp.net'], facebook: ['facebook.com'], instagram: ['instagram.com'], google: ['google.com', 'google.co.id'], bpjs: ['bpjs-kesehatan.go.id', 'bpjsketenagakerjaan.go.id'],
  pln: ['pln.co.id'], jne: ['jne.co.id'], pajak: ['pajak.go.id'],
}
const TWO = /\.(co|go|ac|or|web|sch|desa|my|net|biz|mil|ponpes)\.id$/

export function inspectUrl(raw) {
  let text = raw.trim()
  if (!text) return null
  const hadScheme = /^[a-z][a-z0-9+.-]*:/i.test(text) && !/^[^/]+:\d+/.test(text)
  if (!hadScheme) text = `https://${text}`
  let url
  try { url = new URL(text) } catch { return { error: L('Ini bukan alamat tautan yang valid.', 'This is not a valid link.') } }
  if (!['http:', 'https:'].includes(url.protocol)) return { error: L(`Tautan jenis ${url.protocol} bukan halaman web. Jangan dibuka kalau tidak yakin.`, `A ${url.protocol} link is not a web page. Do not open it unless you are sure.`) }
  if (!url.hostname.includes('.') && !url.hostname.startsWith('[')) return { error: L('Ini bukan alamat tautan yang valid.', 'This is not a valid link.') }
  const host = url.hostname.toLowerCase().replace(/\.$/, '')
  const parts = host.split('.')
  const isIp = /^\d+(\.\d+){3}$/.test(host) || host.startsWith('[')
  const domain = isIp ? host : parts.slice(TWO.test('.' + host) ? -3 : -2).join('.')
  const official = Object.values(BRANDS).flat().includes(domain) || /\.go\.id$/.test(host)
  const found = []
  if (url.username) found.push(L('Ada tanda @ di alamatnya. Bagian sebelum @ hanya pengecoh.', 'There is an @ in the address. Everything before it is a decoy.'))
  if (isIp) found.push(L('Alamatnya berupa angka, bukan nama situs.', 'The address is a number, not a site name.'))
  if (parts.some((p) => p.startsWith('xn--'))) found.push(L('Memakai huruf khusus yang bisa menyerupai huruf biasa.', 'It uses special characters that can mimic normal letters.'))
  if (/\.(apk|exe|msi|bat|scr|dmg)$/i.test(url.pathname)) found.push(L('Mengarah ke berkas aplikasi. Jangan dipasang.', 'It points to an app file. Do not install it.'))
  if (SHORT.includes(domain)) found.push(L('Tautan pendek menyembunyikan alamat aslinya.', 'A short link hides the real address.'))
  if (url.protocol === 'http:') found.push(L('Tidak memakai HTTPS, jadi data yang kamu isi bisa dibaca orang lain di jaringan.', 'It does not use HTTPS, so others on the network can read what you type.'))
  if (!official) {
    const words = (host + url.pathname.toLowerCase()).split(/[^a-z]+/)
    const brand = Object.keys(BRANDS).find((b) => words.includes(b) || (b.length > 4 && host.includes(b)))
    if (brand) found.push(L(`Menyebut "${brand}", padahal domainnya ${domain}, bukan ${BRANDS[brand][0]}.`, `It mentions "${brand}", but the domain is ${domain}, not ${BRANDS[brand][0]}.`))
    if (RISKY.includes(parts.at(-1))) found.push(L(`Akhiran .${parts.at(-1)} sering dipakai situs penipuan.`, `Scam sites often use .${parts.at(-1)}.`))
    if (!isIp && parts.length > 4) found.push(L('Terlalu banyak bagian di depan domain aslinya.', 'There are too many parts in front of the real domain.'))
    if (/(login|verif|hadiah|promo|bantuan|undian|klaim|gratis|blokir|tilang|undangan)/.test(host)) found.push(L('Nama situsnya memakai kata yang sering dipakai untuk memancing.', 'The site name uses words that are common in phishing.'))
  }
  return { domain, found, official }
}

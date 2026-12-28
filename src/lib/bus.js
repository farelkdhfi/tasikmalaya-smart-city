// Sembunyikan isi halaman sebentar supaya kota terlihat penuh.
export const showCity = (on) => window.dispatchEvent(new CustomEvent('tsc:showcase', { detail: on }))
export const openAssistant = (question = '') => window.dispatchEvent(new CustomEvent('tsc:assistant', { detail: question }))

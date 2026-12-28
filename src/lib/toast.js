export const toast = (text, tone = 'ok') =>
  window.dispatchEvent(new CustomEvent('tsc:toast', { detail: { text, tone } }))

export function printSheet() {
  document.body.classList.add('printing')
  window.addEventListener('afterprint', () => document.body.classList.remove('printing'), { once: true })
  window.print()
}
